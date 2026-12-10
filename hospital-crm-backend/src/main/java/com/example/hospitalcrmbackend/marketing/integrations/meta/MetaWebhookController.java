package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@RestController
@RequestMapping("/api/webhooks/meta")
public class MetaWebhookController {
    private final MetaProperties properties;
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    public MetaWebhookController(MetaProperties properties, JdbcTemplate jdbc, ObjectMapper mapper) {
        this.properties = properties;
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @GetMapping
    public ResponseEntity<String> verify(@RequestParam(name = "hub.mode", required = false) String mode,
                                         @RequestParam(name = "hub.verify_token", required = false) String token,
                                         @RequestParam(name = "hub.challenge", required = false) String challenge) {
        if ("subscribe".equals(mode) && StringUtils.hasText(properties.getWebhookVerifyToken())
                && MessageDigest.isEqual(token == null ? new byte[0] : token.getBytes(StandardCharsets.UTF_8),
                properties.getWebhookVerifyToken().getBytes(StandardCharsets.UTF_8))) {
            return ResponseEntity.ok(challenge == null ? "" : challenge);
        }
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body("");
    }

    @PostMapping
    public ResponseEntity<Void> receive(@RequestHeader(name = "X-Hub-Signature-256", required = false) String signature,
                                        @RequestBody byte[] payload) {
        if (!verifySignature(payload, signature)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            JsonNode root = mapper.readTree(payload);
            for (JsonNode entry : root.path("entry")) {
                String entryPageId = entry.path("id").asString(null);
                for (JsonNode change : entry.path("changes")) {
                    if (!"leadgen".equals(change.path("field").asString())) {
                        continue;
                    }
                    JsonNode value = change.path("value");
                    String leadId = value.path("leadgen_id").asString(null);
                    String formId = value.path("form_id").asString(null);
                    String pageId = StringUtils.hasText(entryPageId) ? entryPageId : value.path("page_id").asString(null);

                    UUID org = resolveOrganizationId(pageId, formId);
                    String eventJson = mapper.writeValueAsString(change);
                    String state = org == null ? "UNASSOCIATED" : "PENDING_CRM_WORKFLOW";
                    jdbc.update(
                            "INSERT INTO meta_webhook_events(id, organization_id, event_type, external_lead_id, form_id, page_id, payload, processing_status, processing_attempts, received_at) " +
                                    "VALUES (?, ?, ?, ?, ?, ?, CAST(? AS jsonb), ?, 0, ?) ON CONFLICT (external_lead_id) DO NOTHING",
                            UUID.randomUUID(), org, "leadgen", leadId, formId, pageId, eventJson, state, Timestamp.from(Instant.now())
                    );
                }
            }
            return ResponseEntity.ok().build();
        } catch (Exception ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    private UUID resolveOrganizationId(String pageId, String formId) {
        if (StringUtils.hasText(pageId)) {
            UUID byPage = jdbc.query("SELECT organization_id FROM meta_selected_accounts WHERE page_id = ?",
                    rs -> rs.next() ? rs.getObject(1, UUID.class) : null, pageId);
            if (byPage != null) {
                return byPage;
            }
        }
        if (StringUtils.hasText(formId)) {
            return jdbc.query("SELECT organization_id FROM meta_lead_forms WHERE external_form_id = ? LIMIT 1",
                    rs -> rs.next() ? rs.getObject(1, UUID.class) : null, formId);
        }
        return null;
    }

    boolean verifySignature(byte[] payload, String header) {
        if (!StringUtils.hasText(properties.getAppSecret()) || !StringUtils.hasText(header) || !header.startsWith("sha256=")) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(properties.getAppSecret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] expected = mac.doFinal(payload);
            byte[] supplied = HexFormat.of().parseHex(header.substring(7));
            return MessageDigest.isEqual(expected, supplied);
        } catch (Exception ignored) {
            return false;
        }
    }
}
