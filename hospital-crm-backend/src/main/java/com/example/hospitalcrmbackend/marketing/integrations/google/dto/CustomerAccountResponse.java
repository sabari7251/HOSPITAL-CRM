package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import java.time.Instant;
import java.util.UUID;

public record CustomerAccountResponse(
        UUID id,
        UUID organizationId,
        String customerId,
        String descriptiveName,
        String currencyCode,
        String timeZone,
        boolean testAccount,
        boolean managerAccount,
        String accountStatus,
        boolean selected,
        Instant lastSyncedAt
) {
}
