package com.example.hospitalcrmbackend.admin.dto;

import com.example.hospitalcrmbackend.admin.entity.AdProvider;

import java.time.Instant;
import java.util.UUID;

public record AdEngineConfigResponse(
        UUID id,
        AdProvider provider,
        boolean enabled,
        String accountId,
        String businessOrManagerId,
        String pixelOrConversionId,
        String webhookUrl,
        Integer syncIntervalMinutes,
        String extraConfigJson,
        String oauthStatus,
        String connectedEmail,
        String updatedBy,
        Instant updatedAt
) {}
