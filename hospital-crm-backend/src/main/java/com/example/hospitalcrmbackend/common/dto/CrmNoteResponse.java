package com.example.hospitalcrmbackend.common.dto;

import java.time.Instant;
import java.util.UUID;

public record CrmNoteResponse(
        UUID id,
        String entityType,
        UUID entityId,
        String channel,
        String body,
        String authorName,
        Instant createdAt
) {}
