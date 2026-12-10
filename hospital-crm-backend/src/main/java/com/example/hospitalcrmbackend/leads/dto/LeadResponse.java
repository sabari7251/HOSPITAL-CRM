package com.example.hospitalcrmbackend.leads.dto;

import com.example.hospitalcrmbackend.leads.entity.LeadStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record LeadResponse(
        UUID id, String firstName, String lastName, String leadType, String email, String mobileNumber,
        String preferredContactMethod, String preferredLanguage, String preferredFacility,
        String enquirySummary, String leadSource, String campaign, String referralDetails,
        LeadStatus leadStatus, Long ownerId, Long teamId, String marketingPlatform,
        String platformLeadId, String campaignId, String adGroupId, String adId, String clickId,
        BigDecimal conversionValue, Instant createdAt, Instant updatedAt,
        UUID assignedToUserId, String assignedToUserName, UUID convertedContactId, Instant convertedAt,
        String preferredService, LocalDate appointmentDate
) {}
