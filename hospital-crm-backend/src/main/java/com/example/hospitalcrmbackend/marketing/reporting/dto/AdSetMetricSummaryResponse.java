package com.example.hospitalcrmbackend.marketing.reporting.dto;

import java.math.BigDecimal;

public record AdSetMetricSummaryResponse(
        String provider,
        String accountId,
        String campaignId,
        String adSetId,
        String adSetName,
        String status,
        String currencyCode,
        long impressions,
        long clicks,
        BigDecimal spend,
        BigDecimal conversions,
        BigDecimal ctr,
        BigDecimal cpc
) {}
