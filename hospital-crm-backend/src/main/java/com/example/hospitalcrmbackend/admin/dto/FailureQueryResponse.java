package com.example.hospitalcrmbackend.admin.dto;

import com.example.hospitalcrmbackend.admin.entity.AdProvider;
import com.example.hospitalcrmbackend.admin.entity.FailureSeverity;
import com.example.hospitalcrmbackend.admin.entity.FailureStatus;

import java.time.Instant;
import java.util.UUID;

public record FailureQueryResponse(
        UUID id,
        AdProvider provider,
        String title,
        String errorCode,
        String description,
        UUID reportedByUserId,
        String reportedByName,
        FailureSeverity severity,
        FailureStatus status,
        String resolutionNotes,
        String resolvedBy,
        Instant resolvedAt,
        Instant createdAt,
        Instant updatedAt
) {}
