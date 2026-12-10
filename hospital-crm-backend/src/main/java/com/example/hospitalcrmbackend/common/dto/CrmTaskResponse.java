package com.example.hospitalcrmbackend.common.dto;

import java.time.Instant;
import java.util.UUID;

public record CrmTaskResponse(
        UUID id,
        String entityType,
        UUID entityId,
        String title,
        String channel,
        Instant dueAt,
        Instant reminderAt,
        String status,
        UUID assignedToUserId,
        Instant createdAt,
        Instant updatedAt
) {}
