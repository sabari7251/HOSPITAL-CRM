package com.example.hospitalcrmbackend.marketing.content.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record ContentTaskRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 150) String serviceName,
        @Size(max = 200) String campaignRequirement,
        @NotBlank String instructions,
        UUID assignedToUserId,
        @Size(max = 150) String assignedByName,
        Instant dueAt
) {}
