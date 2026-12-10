package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class MetaLeadWebhookProcessor {

    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    private final MetaIntegrationService integrationService;
    private final MetaLeadCaptureService leadCaptureService;
    private final MetaProperties properties;
    private final RestClient.Builder restClientBuilder;

    @Scheduled(fixedDelayString = "${meta.leads.processing-delay-ms:5000}")
    public void processPending() {
        List<Event> events = jdbc.query(
                "SELECT id, organization_id, external_lead_id, page_id, payload::text " +
                        "FROM meta_webhook_events " +
                        "WHERE processing_status IN ('PENDING_CRM_WORKFLOW', 'PENDING', 'FAILED') " +
                        "AND processing_attempts < 10 AND organization_id IS NOT NULL " +
                        "ORDER BY received_at LIMIT 50",
                (rs, n) -> new Event(
                        rs.getObject(1, UUID.class),
                        rs.getObject(2, UUID.class),
                        rs.getString(3),
                        rs.getString(4),
                        rs.getString(5)
                )
        );
        for (Event event : events) {
            process(event);
        }
    }

    @Transactional
    public void process(Event event) {
        int claimed = jdbc.update(
                "UPDATE meta_webhook_events SET processing_status = 'PROCESSING', processing_attempts = processing_attempts + 1 " +
                        "WHERE id = ? AND processing_status IN ('PENDING_CRM_WORKFLOW', 'PENDING', 'FAILED')",
                event.id()
        );
        if (claimed == 0) {
            return;
        }
        try {
            if (!StringUtils.hasText(event.externalLeadId())) {
                throw new IllegalArgumentException("Webhook event is missing external_lead_id.");
            }
            JsonNode changeNode = StringUtils.hasText(event.payload()) ? mapper.readTree(event.payload()) : null;
            JsonNode webhookValue = changeNode == null ? null : changeNode.path("value");

            String token = StringUtils.hasText(event.pageId())
                    ? integrationService.pageAccessToken(event.organizationId(), event.pageId())
                    : integrationService.access(event.organizationId());

            JsonNode leadNode = fetchLeadFromGraph(event.externalLeadId(), token);
            leadCaptureService.captureLead(event.organizationId(), event.externalLeadId(), leadNode, webhookValue);

            jdbc.update(
                    "UPDATE meta_webhook_events SET processing_status = 'PROCESSED', error_message = NULL, processed_at = ? WHERE id = ?",
                    Timestamp.from(Instant.now()), event.id()
            );
        } catch (Exception ex) {
            log.warn("Failed to process Meta lead webhook event id={} leadId={}: {}",
                    event.id(), event.externalLeadId(), ex.getMessage());
            jdbc.update(
                    "UPDATE meta_webhook_events SET processing_status = 'FAILED', error_message = ?, processed_at = ? WHERE id = ?",
                    truncate(ex.getMessage(), 1000), Timestamp.from(Instant.now()), event.id()
            );
        }
    }

    private JsonNode fetchLeadFromGraph(String externalLeadId, String token) {
        String version = properties.getGraphApiVersion();
        if (!StringUtils.hasText(version)) {
            throw new IllegalStateException("META_GRAPH_API_VERSION is not configured.");
        }
        String normalizedVersion = version.startsWith("v") ? version : "v" + version;
        java.net.URI uri = UriComponentsBuilder
                .fromUriString(properties.getGraphBaseUrl() + "/" + normalizedVersion + "/" + externalLeadId)
                .queryParam("fields", "id,created_time,ad_id,ad_name,adset_id,adset_name,campaign_id,campaign_name,form_id,field_data")
                .queryParam("access_token", token)
                .build()
                .encode()
                .toUri();
        String raw = restClientBuilder.build().get().uri(uri).retrieve().body(String.class);
        if (!StringUtils.hasText(raw)) {
            throw new IllegalStateException("Meta returned an empty response while fetching lead " + externalLeadId);
        }
        return mapper.readTree(raw);
    }

    private String truncate(String msg, int maxLen) {
        if (msg == null) return "Unknown error";
        return msg.length() <= maxLen ? msg : msg.substring(0, maxLen);
    }

    public record Event(UUID id, UUID organizationId, String externalLeadId, String pageId, String payload) {
    }
}
