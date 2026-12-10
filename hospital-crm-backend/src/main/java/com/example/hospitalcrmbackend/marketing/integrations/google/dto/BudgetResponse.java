package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record BudgetResponse(
        UUID id,
        UUID organizationId,
        UUID googleAdsAccountId,
        String googleBudgetId,
        String resourceName,
        String name,
        Long amountMicros,
        BigDecimal dailyAmount,
        String deliveryMethod,
        boolean explicitlyShared,
        String status,
        Instant createdAt
) {
}
