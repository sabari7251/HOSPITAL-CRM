package com.example.hospitalcrmbackend.marketing.campaigns.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record CreateCampaignRequest(
        @NotBlank(message = "Campaign name is required")
        @Size(max = 255, message = "Campaign name must be at most 255 characters")
        String name,

        @NotBlank(message = "advertisingChannelType is required")
        @Pattern(regexp = "^(SEARCH|DISPLAY|SHOPPING|VIDEO|PERFORMANCE_MAX)$",
                message = "advertisingChannelType must be SEARCH, DISPLAY, SHOPPING, VIDEO, or PERFORMANCE_MAX")
        String advertisingChannelType,

        @NotNull(message = "budgetId is required")
        UUID budgetId,

        @NotBlank(message = "biddingStrategyType is required")
        @Pattern(regexp = "^(MANUAL_CPC|MAXIMIZE_CONVERSIONS|TARGET_CPA|TARGET_ROAS)$",
                message = "biddingStrategyType must be MANUAL_CPC, MAXIMIZE_CONVERSIONS, TARGET_CPA, or TARGET_ROAS")
        String biddingStrategyType,

        @Positive(message = "targetCpaMicros must be positive")
        Long targetCpaMicros,

        @Positive(message = "targetRoas must be positive")
        Double targetRoas,

        LocalDate startDate,
        LocalDate endDate
) {
}
