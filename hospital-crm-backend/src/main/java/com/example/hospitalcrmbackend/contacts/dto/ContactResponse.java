package com.example.hospitalcrmbackend.contacts.dto;

import com.example.hospitalcrmbackend.contacts.entity.LifecycleStage;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ContactResponse(
        UUID id,
        String firstName,
        String lastName,
        String email,
        String mobileNumber,
        String alternatePhone,
        LocalDate dateOfBirth,
        String gender,
        String address,
        String city,
        String preferredLanguage,
        String preferredFacility,
        LifecycleStage lifecycleStage,
        UUID ownerUserId,
        String ownerUserName,
        UUID convertedFromLeadId,
        String notesSummary,
        Instant createdAt,
        Instant updatedAt
) {}
