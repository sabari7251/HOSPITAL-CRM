package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import java.time.Instant;
import java.util.UUID;

public record AdGroupResponse(
        UUID id,
        UUID organizationId,
        UUID campaignId,
        String googleAdGroupId,
        String resourceName,
        String name,
        String adGroupType,
        Long cpcBidMicros,
        String status,
        Instant createdAt,
        Instant updatedAt
) {
}
