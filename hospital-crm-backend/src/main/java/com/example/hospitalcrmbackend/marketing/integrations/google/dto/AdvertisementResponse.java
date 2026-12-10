package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AdvertisementResponse(
        UUID id,
        UUID organizationId,
        UUID adGroupId,
        String googleAdId,
        String resourceName,
        String adType,
        List<String> headlines,
        List<String> descriptions,
        List<String> finalUrls,
        String path1,
        String path2,
        String status,
        String approvalStatus,
        Instant createdAt,
        Instant updatedAt
) {
}
