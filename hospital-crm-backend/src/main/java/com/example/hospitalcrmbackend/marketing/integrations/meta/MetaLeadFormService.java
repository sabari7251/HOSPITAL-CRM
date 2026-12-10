package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaLeadFormRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaLeadFormResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaLeadSyncResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaLeadForm;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaSelectedAccount;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaCampaignRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaLeadFormRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaSelectedAccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class MetaLeadFormService {

    private static final Set<String> SUPPORTED_STANDARD_FIELDS = Set.of(
            "FULL_NAME", "FIRST_NAME", "LAST_NAME",
            "EMAIL", "PHONE_NUMBER", "PHONE",
            "CITY", "STATE", "ZIP", "POSTAL_CODE", "COUNTRY", "STREET_ADDRESS"
    );

    private final MetaIntegrationService integrationService;
    private final MetaSelectedAccountRepository selectedAccountRepository;
    private final MetaCampaignRepository campaignRepository;
    private final MetaLeadFormRepository leadFormRepository;
    private final MetaLeadCaptureService leadCaptureService;
    private final MetaProperties properties;
    private final ObjectMapper objectMapper;
    private final RestClient.Builder restClientBuilder;
    private final JdbcTemplate jdbc;

    @Transactional
    public MetaLeadFormResponse create(UUID organizationId, CreateMetaLeadFormRequest request) {
        MetaSelectedAccount selected = requireSelectedPage(organizationId);
        if (request.metaCampaignId() != null) {
            campaignRepository.findByIdAndOrganizationId(request.metaCampaignId(), organizationId)
                    .orElseThrow(() -> new ResourceNotFoundException("Meta campaign not found: " + request.metaCampaignId()));
        }

        validateHttpUrl(request.privacyPolicyUrl(), "privacyPolicyUrl");
        if (StringUtils.hasText(request.followUpActionUrl())) {
            validateHttpUrl(request.followUpActionUrl(), "followUpActionUrl");
        }

        List<String> normalizedFields = request.fields().stream()
                .map(f -> f.trim().toUpperCase(Locale.ROOT))
                .distinct()
                .toList();
        if (!normalizedFields.contains("PHONE_NUMBER") && !normalizedFields.contains("PHONE")) {
            throw new IllegalArgumentException("PHONE_NUMBER is required to create CRM leads.");
        }
        for (String field : normalizedFields) {
            if (!SUPPORTED_STANDARD_FIELDS.contains(field)) {
                throw new IllegalArgumentException("Unsupported Meta lead form field: " + field);
            }
        }

        List<String> customQuestions = request.customQuestions() == null
                ? List.of()
                : request.customQuestions().stream().filter(StringUtils::hasText).map(String::trim).toList();
        if (customQuestions.size() > 5) {
            throw new IllegalArgumentException("At most five custom questions are supported.");
        }

        List<Map<String, Object>> metaQuestions = buildMetaQuestions(normalizedFields, customQuestions);
        String questionsJson = writeJson(metaQuestions);
        String privacyPolicyJson = writeJson(Map.of(
                "url", request.privacyPolicyUrl().trim(),
                "link_text", StringUtils.hasText(request.privacyPolicyLinkText()) ? request.privacyPolicyLinkText().trim() : "Privacy Policy"
        ));
        String locale = StringUtils.hasText(request.locale()) ? request.locale().trim().toUpperCase(Locale.ROOT) : "EN_US";

        String pageToken = integrationService.pageAccessToken(organizationId, selected.getPageId());
        Map<String, String> params = new LinkedHashMap<>();
        params.put("name", request.name().trim());
        params.put("questions", questionsJson);
        params.put("privacy_policy", privacyPolicyJson);
        params.put("locale", locale);
        if (StringUtils.hasText(request.followUpActionUrl())) {
            params.put("follow_up_action_url", request.followUpActionUrl().trim());
        }

        JsonNode created = postForm(selected.getPageId() + "/leadgen_forms", pageToken, params);
        String externalFormId = created.path("id").asString(null);
        if (!StringUtils.hasText(externalFormId)) {
            throw error(HttpStatus.BAD_GATEWAY, "META_LEAD_FORM_ID_MISSING", "Meta response did not include an ID for the created lead form.");
        }

        try {
            integrationService.subscribePageToLeadgen(organizationId, selected.getPageId());
        } catch (RuntimeException ex) {
            log.warn("Best-effort Page leadgen webhook subscription failed for org={} page={}: {}",
                    organizationId, selected.getPageId(), ex.getMessage());
        }

        MetaLeadForm saved = leadFormRepository.save(new MetaLeadForm(
                organizationId,
                selected.getPageId(),
                externalFormId,
                request.metaCampaignId(),
                request.name().trim(),
                "ACTIVE",
                locale,
                questionsJson,
                request.privacyPolicyUrl().trim(),
                StringUtils.hasText(request.followUpActionUrl()) ? request.followUpActionUrl().trim() : null
        ));

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<MetaLeadFormResponse> list(UUID organizationId) {
        return leadFormRepository.findAllByOrganizationIdOrderByCreatedAtDesc(organizationId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MetaLeadFormResponse get(UUID organizationId, UUID formId) {
        MetaLeadForm form = leadFormRepository.findByIdAndOrganizationId(formId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Meta lead form not found: " + formId));
        return toResponse(form);
    }

    @Transactional
    public List<MetaLeadFormResponse> syncRemoteForms(UUID organizationId) {
        MetaSelectedAccount selected = requireSelectedPage(organizationId);
        String pageToken = integrationService.pageAccessToken(organizationId, selected.getPageId());
        JsonNode result = graphGet(selected.getPageId() + "/leadgen_forms", pageToken,
                "fields", "id,name,status,locale,privacy_policy_url,follow_up_action_url,questions");
        List<MetaLeadFormResponse> synced = new ArrayList<>();
        for (JsonNode node : result.path("data")) {
            String externalId = node.path("id").asString(null);
            if (!StringUtils.hasText(externalId)) {
                continue;
            }
            MetaLeadForm form = leadFormRepository.findByOrganizationIdAndExternalFormId(organizationId, externalId)
                    .orElseGet(() -> new MetaLeadForm(
                            organizationId,
                            selected.getPageId(),
                            externalId,
                            null,
                            node.path("name").asString("Meta Lead Form"),
                            node.path("status").asString("ACTIVE"),
                            node.path("locale").asString("EN_US"),
                            writeJson(node.path("questions").isArray() ? node.path("questions") : List.of()),
                            node.path("privacy_policy_url").asString("https://facebook.com/privacy/policy"),
                            node.path("follow_up_action_url").asString(null)
                    ));
            if (StringUtils.hasText(node.path("status").asString(null))) {
                form.setStatus(node.path("status").asString("ACTIVE"));
            }
            if (StringUtils.hasText(node.path("name").asString(null))) {
                form.setName(node.path("name").asString(form.getName()));
            }
            synced.add(toResponse(leadFormRepository.save(form)));
        }
        return synced;
    }

    @Transactional
    public MetaLeadSyncResponse syncLeads(UUID organizationId, UUID formId) {
        MetaLeadForm form = leadFormRepository.findByIdAndOrganizationId(formId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Meta lead form not found: " + formId));
        String pageToken = integrationService.pageAccessToken(organizationId, form.getPageId());
        JsonNode result = graphGet(form.getExternalFormId() + "/leads", pageToken,
                "fields", "id,created_time,ad_id,ad_name,adset_id,adset_name,campaign_id,campaign_name,form_id,field_data",
                "limit", "100");
        int fetched = 0;
        int created = 0;
        int duplicates = 0;
        int failed = 0;
        for (JsonNode leadNode : result.path("data")) {
            fetched++;
            String leadId = leadNode.path("id").asString(null);
            try {
                MetaLeadCaptureService.CaptureOutcome outcome = leadCaptureService.captureLead(organizationId, leadId, leadNode, null);
                if (outcome == MetaLeadCaptureService.CaptureOutcome.CREATED) {
                    created++;
                } else {
                    duplicates++;
                }
            } catch (RuntimeException ex) {
                failed++;
                log.warn("Failed to capture synced Meta lead id={} for org={}: {}", leadId, organizationId, ex.getMessage());
            }
        }
        return new MetaLeadSyncResponse(form.getExternalFormId(), fetched, created, duplicates, failed);
    }

    private List<Map<String, Object>> buildMetaQuestions(List<String> fields, List<String> customQuestions) {
        List<Map<String, Object>> questions = new ArrayList<>();
        for (String field : fields) {
            String metaType = switch (field) {
                case "PHONE_NUMBER" -> "PHONE";
                case "POSTAL_CODE" -> "ZIP";
                default -> field;
            };
            questions.add(Map.of("type", metaType));
        }
        for (int i = 0; i < customQuestions.size(); i++) {
            questions.add(Map.of(
                    "type", "CUSTOM",
                    "key", "custom_question_" + (i + 1),
                    "label", customQuestions.get(i)
            ));
        }
        return questions;
    }

    private MetaSelectedAccount requireSelectedPage(UUID organizationId) {
        MetaSelectedAccount selected = selectedAccountRepository.findByOrganizationId(organizationId)
                .orElseThrow(() -> error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_NOT_SELECTED",
                        "Select a Meta ad account and Page in integration settings first."));
        if (!StringUtils.hasText(selected.getPageId())) {
            throw error(HttpStatus.PRECONDITION_FAILED, "META_PAGE_NOT_SELECTED",
                    "Select a Facebook Page in integration settings before managing lead forms.");
        }
        return selected;
    }

    private void validateHttpUrl(String rawUrl, String fieldName) {
        try {
            URI uri = URI.create(rawUrl.trim());
            if ((!"https".equalsIgnoreCase(uri.getScheme()) && !"http".equalsIgnoreCase(uri.getScheme()))
                    || !StringUtils.hasText(uri.getHost())) {
                throw new IllegalArgumentException(fieldName + " must be a valid HTTP/HTTPS URL.");
            }
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(fieldName + " must be a valid HTTP/HTTPS URL.");
        }
    }

    private MetaLeadFormResponse toResponse(MetaLeadForm form) {
        HealthStats stats = jdbc.query(
                "SELECT MAX(received_at) AS last_event, " +
                        "COUNT(CASE WHEN processing_status = 'FAILED' AND processing_attempts >= 10 THEN 1 END) AS failed " +
                        "FROM meta_webhook_events WHERE organization_id = ? AND form_id = ?",
                rs -> {
                    if (!rs.next()) {
                        return new HealthStats(null, 0);
                    }
                    Timestamp ts = rs.getTimestamp("last_event");
                    return new HealthStats(ts == null ? null : ts.toInstant(), rs.getInt("failed"));
                },
                form.getOrganizationId(), form.getExternalFormId()
        );
        String health = stats != null && stats.failed > 0
                ? "ERROR"
                : (stats == null || stats.lastEvent == null ? "WAITING" : "HEALTHY");
        return new MetaLeadFormResponse(
                form.getId(),
                form.getOrganizationId(),
                form.getPageId(),
                form.getExternalFormId(),
                form.getMetaCampaignId(),
                form.getName(),
                form.getStatus(),
                form.getLocale(),
                form.getQuestions(),
                form.getPrivacyPolicyUrl(),
                form.getFollowUpActionUrl(),
                health,
                stats == null ? null : stats.lastEvent,
                form.getCreatedAt()
        );
    }

    private JsonNode postForm(String path, String token, Map<String, String> values) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        values.forEach(form::add);
        form.add("access_token", token);
        String url = UriComponentsBuilder.fromUriString(properties.getGraphBaseUrl() + "/" + version() + "/" + path).build().toUriString();
        try {
            String raw = restClientBuilder.build().post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(String.class);
            if (!StringUtils.hasText(raw)) {
                throw error(HttpStatus.BAD_GATEWAY, "META_EMPTY_RESPONSE", "Meta returned an empty response while creating a lead form.");
            }
            return objectMapper.readTree(raw);
        } catch (RestClientResponseException ex) {
            throw error(HttpStatus.BAD_GATEWAY, "META_LEAD_FORM_API_ERROR",
                    "Meta rejected lead form request (HTTP " + ex.getStatusCode().value() + "): " + ex.getResponseBodyAsString());
        }
    }

    private JsonNode graphGet(String path, String token, String... pairs) {
        UriComponentsBuilder b = UriComponentsBuilder.fromUriString(properties.getGraphBaseUrl() + "/" + version() + "/" + path);
        if (token != null) {
            b.queryParam("access_token", token);
        }
        for (int i = 0; i + 1 < pairs.length; i += 2) {
            b.queryParam(pairs[i], pairs[i + 1]);
        }
        try {
            String raw = restClientBuilder.build().get().uri(b.build().encode().toUri()).retrieve().body(String.class);
            if (!StringUtils.hasText(raw)) {
                throw error(HttpStatus.BAD_GATEWAY, "META_EMPTY_RESPONSE", "Meta returned an empty response.");
            }
            return objectMapper.readTree(raw);
        } catch (RestClientResponseException ex) {
            throw error(HttpStatus.BAD_GATEWAY, "META_LEAD_FORM_API_ERROR",
                    "Meta Graph API request failed (HTTP " + ex.getStatusCode().value() + "): " + ex.getResponseBodyAsString());
        }
    }

    private String version() {
        String v = properties.getGraphApiVersion();
        if (!StringUtils.hasText(v)) {
            throw error(HttpStatus.INTERNAL_SERVER_ERROR, "META_VERSION_MISSING", "META_GRAPH_API_VERSION is not configured.");
        }
        return v.startsWith("v") ? v : "v" + v;
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Unable to encode Meta lead form data.", ex);
        }
    }

    private GoogleAdsIntegrationException error(HttpStatus status, String code, String message) {
        return new GoogleAdsIntegrationException(status, code, message);
    }

    private record HealthStats(Instant lastEvent, int failed) {
    }
}
