package com.example.hospitalcrmbackend.common.dto;

import java.time.Instant;
import java.util.UUID;

public record ActivityResponse(
        UUID id,
        String type,
        String channel,
        String title,
        String description,
        String entityType,
        UUID entityId,
        String entityName,
        String actorName,
        Instant createdAt
) {}
