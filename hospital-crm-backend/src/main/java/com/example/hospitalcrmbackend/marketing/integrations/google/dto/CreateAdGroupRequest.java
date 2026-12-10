package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CreateAdGroupRequest(
        @NotNull(message = "campaignId is required")
        UUID campaignId,

        @NotBlank(message = "Ad group name is required")
        @Size(max = 255, message = "Ad group name must be at most 255 characters")
        String name,

        @Pattern(regexp = "^(SEARCH_STANDARD|DISPLAY_STANDARD|SHOPPING_PRODUCT_ADS)$",
                message = "adGroupType must be SEARCH_STANDARD, DISPLAY_STANDARD, or SHOPPING_PRODUCT_ADS")
        String adGroupType,

        @Positive(message = "cpcBidMicros must be positive")
        Long cpcBidMicros,

        @Pattern(regexp = "^(ENABLED|PAUSED)$", message = "status must be ENABLED or PAUSED")
        String status
) {
}
