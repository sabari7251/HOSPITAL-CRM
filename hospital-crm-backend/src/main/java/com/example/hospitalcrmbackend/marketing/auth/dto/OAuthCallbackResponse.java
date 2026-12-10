package com.example.hospitalcrmbackend.marketing.auth.dto;

import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus;

import java.time.Instant;
import java.util.UUID;

public record OAuthCallbackResponse(
        UUID integrationId,
        UUID organizationId,
        String provider,
        OAuthIntegrationStatus status,
        Instant connectedAt,
        String scopes,
        String redirectAfter
) {
}
