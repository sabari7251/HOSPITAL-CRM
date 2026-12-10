package com.example.hospitalcrmbackend.marketing.campaigns.dto;

import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record UpdateCampaignRequest(
        @Size(max = 255, message = "Campaign name must be at most 255 characters")
        String name,
        UUID budgetId,
        LocalDate startDate,
        LocalDate endDate
) {
}
