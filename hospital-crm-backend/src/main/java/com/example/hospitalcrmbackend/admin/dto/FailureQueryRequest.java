package com.example.hospitalcrmbackend.admin.dto;

import com.example.hospitalcrmbackend.admin.entity.AdProvider;
import com.example.hospitalcrmbackend.admin.entity.FailureSeverity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record FailureQueryRequest(
        @NotNull AdProvider provider,
        @NotBlank @Size(max = 200) String title,
        @Size(max = 64) String errorCode,
        @NotBlank String description,
        UUID reportedByUserId,
        @Size(max = 150) String reportedByName,
        FailureSeverity severity
) {}
