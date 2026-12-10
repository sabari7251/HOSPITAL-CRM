package com.example.hospitalcrmbackend.marketing.reporting.dto;

import java.math.BigDecimal;

public record AdMetricSummaryResponse(
        String provider,
        String accountId,
        String campaignId,
        String adSetId,
        String adId,
        String adName,
        String status,
        String currencyCode,
        long impressions,
        long clicks,
        BigDecimal spend,
        BigDecimal conversions,
        BigDecimal ctr,
        BigDecimal cpc
) {}
