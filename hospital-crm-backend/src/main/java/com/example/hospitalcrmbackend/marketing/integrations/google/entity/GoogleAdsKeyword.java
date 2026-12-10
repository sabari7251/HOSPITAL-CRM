package com.example.hospitalcrmbackend.marketing.integrations.google.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "google_ads_keywords")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoogleAdsKeyword {

    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "ad_group_id", nullable = false)
    private UUID adGroupId;

    @Column(name = "google_criterion_id", nullable = false, length = 64)
    private String googleCriterionId;

    @Column(name = "resource_name", nullable = false)
    private String resourceName;

    @Column(name = "keyword_text", nullable = false)
    private String keywordText;

    @Column(name = "match_type", nullable = false, length = 32)
    private String matchType;

    @Column(name = "cpc_bid_micros")
    private Long cpcBidMicros;

    @Column(nullable = false)
    private boolean negative;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        createdAt = Instant.now();
    }
}
