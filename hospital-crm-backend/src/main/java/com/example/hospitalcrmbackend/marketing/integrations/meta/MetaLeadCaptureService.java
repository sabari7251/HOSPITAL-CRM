package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.leads.entity.Lead;
import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import com.example.hospitalcrmbackend.leads.repository.LeadRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tools.jackson.databind.JsonNode;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MetaLeadCaptureService {

    public enum CaptureOutcome {
        CREATED,
        DUPLICATE
    }

    private static final Set<String> STANDARD_CONTACT_FIELDS = Set.of(
            "FULL_NAME", "FIRST_NAME", "LAST_NAME",
            "EMAIL", "WORK_EMAIL",
            "PHONE_NUMBER", "PHONE", "MOBILE_NUMBER", "WORK_PHONE_NUMBER"
    );

    private final LeadRepository leadRepository;

    @Transactional
    public CaptureOutcome captureLead(UUID organizationId, String externalLeadId, JsonNode leadNode, JsonNode webhookValueFallback) {
        if (!StringUtils.hasText(externalLeadId)) {
            throw new IllegalArgumentException("External Meta leadgen_id is required.");
        }
        if (leadRepository.existsByOrganizationIdAndMarketingPlatformAndPlatformLeadId(organizationId, "META_ADS", externalLeadId)) {
            return CaptureOutcome.DUPLICATE;
        }

        Map<String, String> values = extractFieldData(leadNode);
        String fullName = firstNonBlank(values, "FULL_NAME");
        String firstName = firstNonBlank(values, "FIRST_NAME");
        String lastName = firstNonBlank(values, "LAST_NAME");
        if (!StringUtils.hasText(firstName) && StringUtils.hasText(fullName)) {
            int spaceIdx = fullName.indexOf(' ');
            firstName = spaceIdx < 0 ? fullName : fullName.substring(0, spaceIdx).trim();
            if (!StringUtils.hasText(lastName) && spaceIdx >= 0) {
                lastName = fullName.substring(spaceIdx + 1).trim();
            }
        }

        String phone = firstNonBlank(values, "PHONE_NUMBER", "PHONE", "MOBILE_NUMBER", "WORK_PHONE_NUMBER");
        if (!StringUtils.hasText(firstName) || !StringUtils.hasText(phone)) {
            throw new IllegalArgumentException("Required lead name or phone_number is missing.");
        }
        if (phone.length() > 20) {
            phone = phone.substring(0, 20);
        }

        String email = blankToNull(firstNonBlank(values, "EMAIL", "WORK_EMAIL"));
        String campaignName = blankToNull(text(leadNode, "campaign_name"));
        String campaignId = firstNonBlankText(leadNode, webhookValueFallback, "campaign_id");
        String adSetId = firstNonBlankText(leadNode, webhookValueFallback, "adset_id");
        if (!StringUtils.hasText(adSetId)) {
            adSetId = blankToNull(text(webhookValueFallback, "adgroup_id"));
        }
        String adId = firstNonBlankText(leadNode, webhookValueFallback, "ad_id");

        Lead lead = Lead.builder()
                .organizationId(organizationId)
                .firstName(firstName)
                .lastName(blankToNull(lastName))
                .email(email)
                .mobileNumber(phone)
                .leadSource("META_ADS_LEAD_FORM")
                .campaign(campaignName != null ? campaignName : "Meta Ads lead form")
                .enquirySummary(questionSummary(values))
                .marketingPlatform("META_ADS")
                .platformLeadId(externalLeadId)
                .campaignId(campaignId)
                .adGroupId(adSetId)
                .adId(adId)
                .leadStatus(LeadStatus.NEW)
                .build();

        leadRepository.save(lead);
        return CaptureOutcome.CREATED;
    }

    private Map<String, String> extractFieldData(JsonNode leadNode) {
        Map<String, String> values = new LinkedHashMap<>();
        if (leadNode == null) {
            return values;
        }
        for (JsonNode item : leadNode.path("field_data")) {
            String rawName = item.path("name").asString("");
            if (!StringUtils.hasText(rawName)) {
                continue;
            }
            String key = rawName.trim().toUpperCase(Locale.ROOT);
            JsonNode valArray = item.path("values");
            String val = valArray.isArray() && !valArray.isEmpty()
                    ? valArray.get(0).asString("")
                    : item.path("value").asString("");
            if (StringUtils.hasText(val)) {
                values.put(key, val.trim());
            }
        }
        return values;
    }

    private String questionSummary(Map<String, String> values) {
        return values.entrySet().stream()
                .filter(e -> !STANDARD_CONTACT_FIELDS.contains(e.getKey()))
                .map(e -> e.getKey() + ": " + e.getValue())
                .reduce((a, b) -> a + "; " + b)
                .orElse(null);
    }

    private String firstNonBlank(Map<String, String> map, String... keys) {
        for (String key : keys) {
            String val = map.get(key);
            if (StringUtils.hasText(val)) {
                return val.trim();
            }
        }
        return "";
    }

    private String firstNonBlankText(JsonNode primary, JsonNode fallback, String field) {
        String p = text(primary, field);
        if (StringUtils.hasText(p)) {
            return p.trim();
        }
        String f = text(fallback, field);
        return StringUtils.hasText(f) ? f.trim() : null;
    }

    private String text(JsonNode node, String field) {
        if (node == null || node.isMissingNode() || node.isNull()) {
            return null;
        }
        JsonNode child = node.path(field);
        return child.isMissingNode() || child.isNull() ? null : child.asString(null);
    }

    private String blankToNull(String s) {
        return StringUtils.hasText(s) ? s.trim() : null;
    }
}
