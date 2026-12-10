package com.example.hospitalcrmbackend.marketing.auth.dto;

import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus;

import java.time.Instant;
import java.util.UUID;

public record MarketingIntegrationSettingsResponse(
        UUID organizationId,
        ProviderSettings google,
        ProviderSettings meta
) {
    public record ProviderSettings(
            OAuthIntegrationStatus status,
            boolean connected,
            Instant tokenExpiresAt,
            String externalAccountEmail,
            Instant connectedAt,
            Instant disconnectedAt,
            String selectedAccountId,
            String selectedAccountName
    ) { }
}
