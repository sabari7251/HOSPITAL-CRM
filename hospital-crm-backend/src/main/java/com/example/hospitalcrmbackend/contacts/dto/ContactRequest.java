package com.example.hospitalcrmbackend.contacts.dto;

import com.example.hospitalcrmbackend.contacts.entity.LifecycleStage;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record ContactRequest(
        @NotBlank @Size(max = 100) String firstName,
        @Size(max = 100) String lastName,
        @Email @Size(max = 255) String email,
        @NotBlank @Size(max = 20) String mobileNumber,
        @Size(max = 20) String alternatePhone,
        LocalDate dateOfBirth,
        @Size(max = 20) String gender,
        @Size(max = 500) String address,
        @Size(max = 100) String city,
        @Size(max = 50) String preferredLanguage,
        @Size(max = 150) String preferredFacility,
        LifecycleStage lifecycleStage,
        UUID ownerUserId,
        String notesSummary
) {}
