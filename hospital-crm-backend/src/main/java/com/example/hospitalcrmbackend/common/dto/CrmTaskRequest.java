package com.example.hospitalcrmbackend.common.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record CrmTaskRequest(
        @NotBlank @Size(max = 255) String title,
        @Size(max = 32) String channel,
        Instant dueAt,
        Instant reminderAt,
        @Size(max = 32) String status,
        UUID assignedToUserId
) {}
