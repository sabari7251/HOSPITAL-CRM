package com.example.hospitalcrmbackend.marketing.reporting.dto;

import java.math.BigDecimal;

/**
 * Combined campaign summary keeping platform-reported metrics strictly separate from
 * first-party CRM lead outcomes.
 */
public record CampaignCrmOverviewResponse(
        String provider,
        String accountId,
        String campaignId,
        String campaignName,
        String currencyCode,
        long impressions,
        long clicks,
        BigDecimal spend,
        BigDecimal platformConversions,
        Long metaLeadActions,
        long crmLeadsCaptured,
        long qualifiedLeads,
        long convertedPatients,
        BigDecimal crmCostPerLead,
        BigDecimal qualifiedLeadRate,
        BigDecimal leadToPatientRate,
        BigDecimal crmRevenueRecorded
) {
}
