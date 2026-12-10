package com.example.hospitalcrmbackend.marketing.content.dto;

import java.time.Instant;
import java.util.UUID;

public record ContentTaskResponse(
        UUID id,
        String title,
        String serviceName,
        String campaignRequirement,
        String instructions,
        UUID assignedToUserId,
        String assignedToUserName,
        String assignedByName,
        String status,
        Instant dueAt,
        Instant createdAt,
        Instant updatedAt
) {}
