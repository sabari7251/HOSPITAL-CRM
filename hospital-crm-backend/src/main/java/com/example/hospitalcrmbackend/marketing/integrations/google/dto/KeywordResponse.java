package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import java.time.Instant;
import java.util.UUID;

public record KeywordResponse(
        UUID id,
        UUID organizationId,
        UUID adGroupId,
        String googleCriterionId,
        String resourceName,
        String keywordText,
        String matchType,
        Long cpcBidMicros,
        boolean negative,
        String status,
        Instant createdAt
) {
}
