package com.example.hospitalcrmbackend.marketing.reporting.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "marketing_campaign_daily_metrics")
public class CampaignDailyMetric {
    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(nullable = false, length = 32)
    private String provider;

    @Column(name = "account_id", nullable = false, length = 128)
    private String accountId;

    @Column(name = "campaign_id", nullable = false, length = 128)
    private String campaignId;

    @Column(name = "campaign_name")
    private String campaignName;

    @Column(name = "campaign_status", length = 32)
    private String campaignStatus;

    @Column(name = "metric_date", nullable = false)
    private LocalDate metricDate;

    @Column(name = "reporting_level", nullable = false, length = 32)
    private String reportingLevel = "CAMPAIGN";

    @Column(name = "breakdown_key", nullable = false, length = 128)
    private String breakdownKey = "NONE";

    @Column(name = "currency_code", length = 16)
    private String currencyCode;

    @Column(nullable = false)
    private long impressions;

    private Long reach;

    @Column(nullable = false)
    private long clicks;

    @Column(name = "link_clicks")
    private Long linkClicks;

    @Column(nullable = false, precision = 18, scale = 6)
    private BigDecimal spend;

    @Column(precision = 18, scale = 6)
    private BigDecimal conversions;

    @Column(name = "cost_per_conversion", precision = 18, scale = 6)
    private BigDecimal costPerConversion;

    @Column(precision = 18, scale = 8)
    private BigDecimal ctr;

    @Column(precision = 18, scale = 6)
    private BigDecimal cpc;

    @Column(precision = 18, scale = 6)
    private BigDecimal cpm;

    @Column(precision = 18, scale = 6)
    private BigDecimal frequency;

    // Google Ads moderate/high significance metrics
    @Column(name = "conversions_value", precision = 18, scale = 6)
    private BigDecimal conversionsValue;

    @Column(name = "conversions_value_per_cost", precision = 18, scale = 6)
    private BigDecimal conversionsValuePerCost;

    @Column(name = "view_through_conversions", precision = 18, scale = 6)
    private BigDecimal viewThroughConversions;

    private Long interactions;

    @Column(name = "interaction_rate", precision = 18, scale = 8)
    private BigDecimal interactionRate;

    @Column(name = "invalid_clicks")
    private Long invalidClicks;

    @Column(name = "invalid_click_rate", precision = 18, scale = 8)
    private BigDecimal invalidClickRate;

    // Meta Ads moderate/high significance metrics
    @Column(name = "inline_link_click_ctr", precision = 18, scale = 8)
    private BigDecimal inlineLinkClickCtr;

    @Column(name = "outbound_clicks")
    private Long outboundClicks;

    @Column(name = "cost_per_outbound_click", precision = 18, scale = 6)
    private BigDecimal costPerOutboundClick;

    @Column(name = "landing_page_views")
    private Long landingPageViews;

    @Column(name = "cost_per_landing_page_view", precision = 18, scale = 6)
    private BigDecimal costPerLandingPageView;

    @Column(name = "lead_actions")
    private Long leadActions;

    @Column(name = "cost_per_lead_action", precision = 18, scale = 6)
    private BigDecimal costPerLeadAction;

    // Audit & attribution metadata
    @Column(name = "attribution_context", columnDefinition = "text")
    private String attributionContext;

    @Column(name = "raw_payload", columnDefinition = "text")
    private String rawPayload;

    @Column(name = "synced_at", nullable = false)
    private Instant syncedAt;

    protected CampaignDailyMetric() {
    }

    public CampaignDailyMetric(UUID organizationId, String provider, String accountId, String campaignId,
                               String campaignName, String campaignStatus, LocalDate metricDate, String currencyCode,
                               long impressions, Long reach, long clicks, Long linkClicks, BigDecimal spend,
                               BigDecimal conversions, BigDecimal ctr, BigDecimal cpc, BigDecimal cpm,
                               BigDecimal frequency) {
        this.id = UUID.randomUUID();
        this.organizationId = organizationId;
        this.provider = provider;
        this.accountId = accountId;
        this.campaignId = campaignId;
        this.campaignName = campaignName;
        this.campaignStatus = campaignStatus;
        this.metricDate = metricDate;
        this.reportingLevel = "CAMPAIGN";
        this.breakdownKey = "NONE";
        this.currencyCode = currencyCode;
        this.impressions = impressions;
        this.reach = reach;
        this.clicks = clicks;
        this.linkClicks = linkClicks;
        this.spend = spend;
        this.conversions = conversions;
        this.ctr = ctr;
        this.cpc = cpc;
        this.cpm = cpm;
        this.frequency = frequency;
        this.syncedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getOrganizationId() { return organizationId; }
    public String getProvider() { return provider; }
    public String getAccountId() { return accountId; }
    public String getCampaignId() { return campaignId; }
    public String getCampaignName() { return campaignName; }
    public String getCampaignStatus() { return campaignStatus; }
    public LocalDate getMetricDate() { return metricDate; }
    public String getReportingLevel() { return reportingLevel; }
    public String getBreakdownKey() { return breakdownKey; }
    public String getCurrencyCode() { return currencyCode; }
    public long getImpressions() { return impressions; }
    public Long getReach() { return reach; }
    public long getClicks() { return clicks; }
    public Long getLinkClicks() { return linkClicks; }
    public BigDecimal getSpend() { return spend; }
    public BigDecimal getConversions() { return conversions; }
    public BigDecimal getCostPerConversion() { return costPerConversion; }
    public BigDecimal getCtr() { return ctr; }
    public BigDecimal getCpc() { return cpc; }
    public BigDecimal getCpm() { return cpm; }
    public BigDecimal getFrequency() { return frequency; }
    public BigDecimal getConversionsValue() { return conversionsValue; }
    public BigDecimal getConversionsValuePerCost() { return conversionsValuePerCost; }
    public BigDecimal getViewThroughConversions() { return viewThroughConversions; }
    public Long getInteractions() { return interactions; }
    public BigDecimal getInteractionRate() { return interactionRate; }
    public Long getInvalidClicks() { return invalidClicks; }
    public BigDecimal getInvalidClickRate() { return invalidClickRate; }
    public BigDecimal getInlineLinkClickCtr() { return inlineLinkClickCtr; }
    public Long getOutboundClicks() { return outboundClicks; }
    public BigDecimal getCostPerOutboundClick() { return costPerOutboundClick; }
    public Long getLandingPageViews() { return landingPageViews; }
    public BigDecimal getCostPerLandingPageView() { return costPerLandingPageView; }
    public Long getLeadActions() { return leadActions; }
    public BigDecimal getCostPerLeadAction() { return costPerLeadAction; }
    public String getAttributionContext() { return attributionContext; }
    public String getRawPayload() { return rawPayload; }
    public Instant getSyncedAt() { return syncedAt; }

    public void refresh(String campaignName, String campaignStatus, String currencyCode, long impressions, Long reach,
                        long clicks, Long linkClicks, BigDecimal spend, BigDecimal conversions, BigDecimal ctr,
                        BigDecimal cpc, BigDecimal cpm, BigDecimal frequency) {
        this.campaignName = campaignName;
        this.campaignStatus = campaignStatus;
        this.currencyCode = currencyCode;
        this.impressions = impressions;
        this.reach = reach;
        this.clicks = clicks;
        this.linkClicks = linkClicks;
        this.spend = spend;
        this.conversions = conversions;
        this.ctr = ctr;
        this.cpc = cpc;
        this.cpm = cpm;
        this.frequency = frequency;
        this.syncedAt = Instant.now();
    }

    public void applyExtendedDetails(String reportingLevel, String breakdownKey, BigDecimal costPerConversion,
                                     BigDecimal conversionsValue, BigDecimal conversionsValuePerCost,
                                     BigDecimal viewThroughConversions, Long interactions, BigDecimal interactionRate,
                                     Long invalidClicks, BigDecimal invalidClickRate, BigDecimal inlineLinkClickCtr,
                                     Long outboundClicks, BigDecimal costPerOutboundClick, Long landingPageViews,
                                     BigDecimal costPerLandingPageView, Long leadActions, BigDecimal costPerLeadAction,
                                     String attributionContext, String rawPayload) {
        if (reportingLevel != null) this.reportingLevel = reportingLevel;
        if (breakdownKey != null) this.breakdownKey = breakdownKey;
        this.costPerConversion = costPerConversion;
        this.conversionsValue = conversionsValue;
        this.conversionsValuePerCost = conversionsValuePerCost;
        this.viewThroughConversions = viewThroughConversions;
        this.interactions = interactions;
        this.interactionRate = interactionRate;
        this.invalidClicks = invalidClicks;
        this.invalidClickRate = invalidClickRate;
        this.inlineLinkClickCtr = inlineLinkClickCtr;
        this.outboundClicks = outboundClicks;
        this.costPerOutboundClick = costPerOutboundClick;
        this.landingPageViews = landingPageViews;
        this.costPerLandingPageView = costPerLandingPageView;
        this.leadActions = leadActions;
        this.costPerLeadAction = costPerLeadAction;
        this.attributionContext = attributionContext;
        this.rawPayload = rawPayload;
        this.syncedAt = Instant.now();
    }
}
