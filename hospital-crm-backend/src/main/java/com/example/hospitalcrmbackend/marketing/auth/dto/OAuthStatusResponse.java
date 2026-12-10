package com.example.hospitalcrmbackend.marketing.auth.dto;

import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus;

import java.time.Instant;
import java.util.UUID;

public record OAuthStatusResponse(
        UUID integrationId,
        UUID organizationId,
        String provider,
        OAuthIntegrationStatus status,
        boolean connected,
        Instant tokenExpiresAt,
        String scopes,
        Instant connectedAt,
        Instant disconnectedAt
) {
}
