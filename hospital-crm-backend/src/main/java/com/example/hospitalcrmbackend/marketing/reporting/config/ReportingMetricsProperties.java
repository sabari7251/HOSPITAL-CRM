package com.example.hospitalcrmbackend.marketing.reporting.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Configuration-driven field and action_type registries for Google Ads and Meta Ads reporting.
 * Avoids hardcoding API field lists, micros divisors, or Meta action_type mappings in service code.
 */
@Configuration
@ConfigurationProperties(prefix = "marketing.reporting")
@Getter
@Setter
public class ReportingMetricsProperties {
    private String defaultLevel = "CAMPAIGN";
    private String defaultBreakdownKey = "NONE";
    private GoogleReportingConfig google = new GoogleReportingConfig();
    private MetaReportingConfig meta = new MetaReportingConfig();

    @Getter
    @Setter
    public static class GoogleReportingConfig {
        private long microsDivisor = 1_000_000L;
        private List<String> fields = List.of(
                "campaign.id",
                "campaign.name",
                "campaign.status",
                "segments.date",
                "metrics.impressions",
                "metrics.clicks",
                "metrics.cost_micros",
                "metrics.conversions",
                "metrics.cost_per_conversion",
                "metrics.conversions_value",
                "metrics.view_through_conversions",
                "metrics.interactions",
                "metrics.interaction_rate",
                "metrics.average_cpm",
                "metrics.ctr",
                "metrics.average_cpc",
                "metrics.invalid_clicks",
                "metrics.invalid_click_rate"
        );
    }

    @Getter
    @Setter
    public static class MetaReportingConfig {
        private String level = "campaign";
        private String timeIncrement = "1";
        private int limit = 500;
        private List<String> fields = List.of(
                "campaign_id",
                "campaign_name",
                "date_start",
                "impressions",
                "reach",
                "clicks",
                "inline_link_clicks",
                "inline_link_click_ctr",
                "outbound_clicks",
                "cost_per_outbound_click",
                "spend",
                "conversions",
                "ctr",
                "cpc",
                "cpm",
                "frequency",
                "actions",
                "cost_per_action_type"
        );
        private List<String> leadActionTypes = List.of(
                "lead",
                "onsite_conversion.lead_grouped",
                "offsite_conversion.fb_pixel_lead"
        );
        private List<String> outboundClickActionTypes = List.of("outbound_click");
        private List<String> landingPageViewActionTypes = List.of("landing_page_view");
    }
}
