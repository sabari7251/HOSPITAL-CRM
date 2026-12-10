package com.example.hospitalcrmbackend.marketing.reporting.dto;

import com.example.hospitalcrmbackend.marketing.reporting.entity.CampaignDailyMetric;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record MetaCampaignMetricResponse(
        String accountId,
        String campaignId,
        String campaignName,
        LocalDate metricDate,
        String reportingLevel,
        String breakdownKey,
        String currencyCode,
        long impressions,
        Long reach,
        BigDecimal frequency,
        long clicks,
        Long linkClicks,
        BigDecimal inlineLinkClickCtr,
        Long outboundClicks,
        BigDecimal costPerOutboundClick,
        Long landingPageViews,
        BigDecimal costPerLandingPageView,
        BigDecimal spend,
        BigDecimal ctr,
        BigDecimal cpc,
        BigDecimal cpm,
        BigDecimal conversions,
        Long leadActions,
        BigDecimal costPerLeadAction,
        String attributionContext,
        Instant syncedAt
) {
    public static MetaCampaignMetricResponse from(CampaignDailyMetric m) {
        return new MetaCampaignMetricResponse(
                m.getAccountId(), m.getCampaignId(), m.getCampaignName(), m.getMetricDate(),
                m.getReportingLevel(), m.getBreakdownKey(), m.getCurrencyCode(),
                m.getImpressions(), m.getReach(), m.getFrequency(), m.getClicks(),
                m.getLinkClicks(), m.getInlineLinkClickCtr(), m.getOutboundClicks(),
                m.getCostPerOutboundClick(), m.getLandingPageViews(), m.getCostPerLandingPageView(),
                m.getSpend(), m.getCtr(), m.getCpc(), m.getCpm(), m.getConversions(),
                m.getLeadActions(), m.getCostPerLeadAction(), m.getAttributionContext(), m.getSyncedAt()
        );
    }
}
