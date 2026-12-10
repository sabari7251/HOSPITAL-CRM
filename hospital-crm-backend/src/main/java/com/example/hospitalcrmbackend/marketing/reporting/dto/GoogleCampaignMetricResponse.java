package com.example.hospitalcrmbackend.marketing.reporting.dto;

import com.example.hospitalcrmbackend.marketing.reporting.entity.CampaignDailyMetric;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record GoogleCampaignMetricResponse(
        String accountId,
        String campaignId,
        String campaignName,
        String campaignStatus,
        LocalDate metricDate,
        String reportingLevel,
        String breakdownKey,
        String currencyCode,
        long impressions,
        long clicks,
        BigDecimal spend,
        BigDecimal ctr,
        BigDecimal cpc,
        BigDecimal cpm,
        BigDecimal conversions,
        BigDecimal costPerConversion,
        BigDecimal conversionsValue,
        BigDecimal conversionsValuePerCost,
        BigDecimal viewThroughConversions,
        Long interactions,
        BigDecimal interactionRate,
        Long invalidClicks,
        BigDecimal invalidClickRate,
        String attributionContext,
        Instant syncedAt
) {
    public static GoogleCampaignMetricResponse from(CampaignDailyMetric m) {
        return new GoogleCampaignMetricResponse(
                m.getAccountId(), m.getCampaignId(), m.getCampaignName(), m.getCampaignStatus(),
                m.getMetricDate(), m.getReportingLevel(), m.getBreakdownKey(), m.getCurrencyCode(),
                m.getImpressions(), m.getClicks(), m.getSpend(), m.getCtr(), m.getCpc(), m.getCpm(),
                m.getConversions(), m.getCostPerConversion(), m.getConversionsValue(),
                m.getConversionsValuePerCost(), m.getViewThroughConversions(), m.getInteractions(),
                m.getInteractionRate(), m.getInvalidClicks(), m.getInvalidClickRate(),
                m.getAttributionContext(), m.getSyncedAt()
        );
    }
}
