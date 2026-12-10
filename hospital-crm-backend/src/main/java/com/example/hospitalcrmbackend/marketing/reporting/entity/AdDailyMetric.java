package com.example.hospitalcrmbackend.marketing.reporting.entity;

import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "marketing_ad_daily_metrics")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdDailyMetric {

    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false, updatable = false)
    private UUID organizationId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private MarketingProvider provider;

    @Column(name = "account_id", nullable = false, length = 128)
    private String accountId;

    @Column(name = "campaign_id", nullable = false, length = 128)
    private String campaignId;

    @Column(name = "ad_set_id", nullable = false, length = 128)
    private String adSetId;

    @Column(name = "ad_id", nullable = false, length = 128)
    private String adId;

    @Column(name = "ad_name", length = 255)
    private String adName;

    @Column(length = 32)
    private String status;

    @Column(name = "metric_date", nullable = false)
    private LocalDate metricDate;

    @Column(name = "currency_code", length = 16)
    private String currencyCode;

    @Column(nullable = false)
    @Builder.Default
    private long impressions = 0;

    @Column(nullable = false)
    @Builder.Default
    private long clicks = 0;

    @Column(nullable = false, precision = 18, scale = 6)
    @Builder.Default
    private BigDecimal spend = BigDecimal.ZERO;

    @Column(precision = 18, scale = 6)
    private BigDecimal conversions;

    @Column(precision = 18, scale = 8)
    private BigDecimal ctr;

    @Column(precision = 18, scale = 6)
    private BigDecimal cpc;

    @Column(precision = 18, scale = 6)
    private BigDecimal cpm;

    @Column(name = "synced_at", nullable = false)
    private Instant syncedAt;

    @PrePersist
    void onCreate() {
        if (id == null) id = UUID.randomUUID();
        if (syncedAt == null) syncedAt = Instant.now();
    }
}
