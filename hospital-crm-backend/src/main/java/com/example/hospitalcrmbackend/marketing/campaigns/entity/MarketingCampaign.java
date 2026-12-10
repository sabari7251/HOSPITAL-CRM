package com.example.hospitalcrmbackend.marketing.campaigns.entity;

import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "marketing_campaigns")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MarketingCampaign {

    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "google_ads_account_id")
    private UUID googleAdsAccountId;

    @Column(name = "budget_id")
    private UUID budgetId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private MarketingProvider provider;

    @Column(name = "google_campaign_id", length = 64)
    private String googleCampaignId;

    @Column(name = "google_resource_name")
    private String googleResourceName;

    @Column(nullable = false)
    private String name;

    @Column(name = "advertising_channel_type", nullable = false, length = 64)
    private String advertisingChannelType;

    @Column(name = "bidding_strategy_type", nullable = false, length = 64)
    private String biddingStrategyType;

    @Column(name = "target_cpa_micros")
    private Long targetCpaMicros;

    @Column(name = "target_roas")
    private Double targetRoas;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (id == null) {
            id = UUID.randomUUID();
        }
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
