package com.example.hospitalcrmbackend.marketing.integrations.google;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/webhooks/google-ads/leads")
public class GoogleLeadWebhookController {
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    public GoogleLeadWebhookController(JdbcTemplate jdbc,ObjectMapper mapper) { this.jdbc=jdbc; this.mapper=mapper; }

    @PostMapping
    public ResponseEntity<String> receive(@RequestBody byte[] payload) {
        try {
            JsonNode root=mapper.readTree(payload);
            String formId=root.path("form_id").asString(null);
            String leadId=root.path("lead_id").asString(null);
            String key=root.path("google_key").asString(null);
            String version=root.path("api_version").asString(null);
            if(!StringUtils.hasText(formId)||!StringUtils.hasText(leadId)||!StringUtils.hasText(key))
                return ResponseEntity.badRequest().body("{\"message\":\"form_id, lead_id and google_key are required\"}");
            var forms=jdbc.query("SELECT organization_id,webhook_secret_hash,schema_version FROM google_lead_forms WHERE form_id=? AND status='ACTIVE'",
                    (rs,n)->new Form(rs.getObject(1,UUID.class),rs.getString(2),rs.getInt(3)),formId);
            if(forms.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("{\"message\":\"Unknown form_id\"}");
            Form form=forms.getFirst();
            String hash=GoogleLeadFormService.sha256(key);
            if(!MessageDigest.isEqual(hash.getBytes(StandardCharsets.US_ASCII),form.secretHash.getBytes(StandardCharsets.US_ASCII)))
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("{\"message\":\"Invalid google_key\"}");
            if(StringUtils.hasText(version) && !version.equals(String.valueOf(form.schemaVersion))
                    && !version.equals(form.schemaVersion + ".0"))
                return ResponseEntity.badRequest().body("{\"message\":\"Unsupported api_version\"}");
            String json=mapper.writeValueAsString(root);
            jdbc.update("INSERT INTO google_lead_webhook_events(id,form_id,organization_id,external_lead_id,payload,processing_status,received_at) VALUES (?,?,?,?,CAST(? AS jsonb),?,?) ON CONFLICT (external_lead_id) DO NOTHING",
                    UUID.randomUUID(),formId,form.organizationId,leadId,json,"PENDING",Timestamp.from(Instant.now()));
            return ResponseEntity.ok("{}");
        } catch(Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("{\"message\":\"Webhook could not be stored\"}");
        }
    }
    private record Form(UUID organizationId,String secretHash,int schemaVersion) { }
}
