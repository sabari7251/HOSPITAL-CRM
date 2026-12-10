package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import java.time.Instant;
import java.util.UUID;

public record LocationCriterionResponse(
        UUID id,
        UUID organizationId,
        UUID campaignId,
        String googleCriterionId,
        String resourceName,
        String geoTargetConstant,
        String locationName,
        boolean negative,
        String status,
        Instant createdAt
) {
}
