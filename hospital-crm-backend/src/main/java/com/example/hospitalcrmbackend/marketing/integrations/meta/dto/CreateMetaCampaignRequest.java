package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public record CreateMetaCampaignRequest(
        @NotBlank @Size(max = 255) String campaignName,
        @NotBlank @Size(max = 80) String objective,
        @NotBlank @Size(max = 255) String adSetName,
        @NotNull @DecimalMin(value = "0.01") BigDecimal dailyBudget,
        @NotNull Map<String, Object> targeting,
        @NotBlank @Size(max = 255) String adName,
        @NotBlank @Size(max = 5000) String primaryText,
        @NotBlank @Size(max = 2000) String headline,
        @Size(max = 2048) String linkUrl,
        @Size(max = 2048) String imageUrl,
        @NotBlank @Size(max = 80) String callToActionType,
        @NotBlank @Size(max = 80) String optimizationGoal,
        @Size(max = 128) String leadFormId,
        List<String> specialAdCategories,
        Instant startTime,
        Instant endTime,
        Boolean adsetBudgetSharingEnabled,
        @Size(max = 80) String bidStrategy,
        @DecimalMin(value = "0.01") BigDecimal bidAmount,
        @Size(max = 255) String imageHash
) {
    public CreateMetaCampaignRequest(
            String campaignName,
            String objective,
            String adSetName,
            BigDecimal dailyBudget,
            Map<String, Object> targeting,
            String adName,
            String primaryText,
            String headline,
            String linkUrl,
            String imageUrl,
            String callToActionType,
            String optimizationGoal
    ) {
        this(campaignName, objective, adSetName, dailyBudget, targeting, adName, primaryText, headline,
                linkUrl, imageUrl, callToActionType, optimizationGoal, null, null, null, null, null, null, null, null);
    }

    public CreateMetaCampaignRequest(
            String campaignName,
            String objective,
            String adSetName,
            BigDecimal dailyBudget,
            Map<String, Object> targeting,
            String adName,
            String primaryText,
            String headline,
            String linkUrl,
            String imageUrl,
            String callToActionType,
            String optimizationGoal,
            String leadFormId,
            List<String> specialAdCategories,
            Instant startTime,
            Instant endTime
    ) {
        this(campaignName, objective, adSetName, dailyBudget, targeting, adName, primaryText, headline,
                linkUrl, imageUrl, callToActionType, optimizationGoal, leadFormId, specialAdCategories, startTime, endTime, null, null, null, null);
    }
}
