package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

import java.time.Instant;
import java.util.UUID;

public record MetaLeadFormResponse(
        UUID id,
        UUID organizationId,
        String pageId,
        String externalFormId,
        UUID metaCampaignId,
        String name,
        String status,
        String locale,
        String questions,
        String privacyPolicyUrl,
        String followUpActionUrl,
        String webhookHealth,
        Instant lastLeadReceivedAt,
        Instant createdAt
) {
}
