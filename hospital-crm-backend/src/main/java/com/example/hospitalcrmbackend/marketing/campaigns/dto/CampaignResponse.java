package com.example.hospitalcrmbackend.marketing.campaigns.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record CampaignResponse(
        UUID id,
        UUID organizationId,
        UUID googleAdsAccountId,
        UUID budgetId,
        String provider,
        String googleCampaignId,
        String googleResourceName,
        String name,
        String advertisingChannelType,
        String biddingStrategyType,
        Long targetCpaMicros,
        Double targetRoas,
        String status,
        LocalDate startDate,
        LocalDate endDate,
        Instant createdAt,
        Instant updatedAt
) {
}
