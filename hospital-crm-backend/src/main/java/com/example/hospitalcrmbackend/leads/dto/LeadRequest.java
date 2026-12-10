package com.example.hospitalcrmbackend.leads.dto;

import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record LeadRequest(
        @NotBlank @Size(max = 100) String firstName,
        @Size(max = 100) String lastName,
        @Size(max = 30) String leadType,
        @Email @Size(max = 255) String email,
        @NotBlank @Size(max = 20) String mobileNumber,
        @Size(max = 20) String preferredContactMethod,
        @Size(max = 50) String preferredLanguage,
        @Size(max = 150) String preferredFacility,
        String enquirySummary,
        @Size(max = 50) String leadSource,
        @Size(max = 150) String campaign,
        @Size(max = 200) String referralDetails,
        LeadStatus leadStatus,
        Long ownerId,
        Long teamId,
        @Size(max = 30) String marketingPlatform,
        @Size(max = 100) String platformLeadId,
        @Size(max = 100) String campaignId,
        @Size(max = 100) String adGroupId,
        @Size(max = 100) String adId,
        @Size(max = 255) String clickId,
        @DecimalMin(value = "0.0", inclusive = true) BigDecimal conversionValue,
        @Size(max = 150) String preferredService
) {
    public LeadRequest(
            String firstName, String lastName, String leadType, String email, String mobileNumber,
            String preferredContactMethod, String preferredLanguage, String preferredFacility,
            String enquirySummary, String leadSource, String campaign, String referralDetails,
            LeadStatus leadStatus, Long ownerId, Long teamId, String marketingPlatform,
            String platformLeadId, String campaignId, String adGroupId, String adId,
            String clickId, BigDecimal conversionValue
    ) {
        this(firstName, lastName, leadType, email, mobileNumber, preferredContactMethod,
                preferredLanguage, preferredFacility, enquirySummary, leadSource, campaign,
                referralDetails, leadStatus, ownerId, teamId, marketingPlatform, platformLeadId,
                campaignId, adGroupId, adId, clickId, conversionValue, null);
    }
}
