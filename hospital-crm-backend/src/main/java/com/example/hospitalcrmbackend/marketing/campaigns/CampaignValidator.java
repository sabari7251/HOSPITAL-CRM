package com.example.hospitalcrmbackend.marketing.campaigns;

import com.example.hospitalcrmbackend.marketing.campaigns.dto.CreateCampaignRequest;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.UpdateCampaignRequest;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class CampaignValidator {

    public void validateCreate(CreateCampaignRequest request) {
        validateDateRange(request.startDate(), request.endDate());
        if ("TARGET_CPA".equals(request.biddingStrategyType()) && request.targetCpaMicros() == null) {
            throw new IllegalArgumentException("targetCpaMicros is required when biddingStrategyType is TARGET_CPA.");
        }
        if ("TARGET_ROAS".equals(request.biddingStrategyType()) && request.targetRoas() == null) {
            throw new IllegalArgumentException("targetRoas is required when biddingStrategyType is TARGET_ROAS.");
        }
    }

    public void validateUpdate(UpdateCampaignRequest request, LocalDate existingStart, LocalDate existingEnd) {
        LocalDate effectiveStart = request.startDate() != null ? request.startDate() : existingStart;
        LocalDate effectiveEnd = request.endDate() != null ? request.endDate() : existingEnd;
        validateDateRange(effectiveStart, effectiveEnd);
    }

    private void validateDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null && endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("endDate cannot be before startDate.");
        }
    }
}
