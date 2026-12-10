package com.example.hospitalcrmbackend.marketing.integrations.google.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
import java.util.UUID;

@Entity
@Table(name = "google_ads_advertisements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoogleAdsAdvertisement {

    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "ad_group_id", nullable = false)
    private UUID adGroupId;

    @Column(name = "google_ad_id", nullable = false, length = 64)
    private String googleAdId;

    @Column(name = "resource_name", nullable = false)
    private String resourceName;

    @Column(name = "ad_type", nullable = false, length = 64)
    private String adType;

    @Column(name = "headlines_json", nullable = false, columnDefinition = "TEXT")
    private String headlinesJson;

    @Column(name = "descriptions_json", nullable = false, columnDefinition = "TEXT")
    private String descriptionsJson;

    @Column(name = "final_urls_json", nullable = false, columnDefinition = "TEXT")
    private String finalUrlsJson;

    @Column(length = 30)
    private String path1;

    @Column(length = 30)
    private String path2;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "approval_status", length = 64)
    private String approvalStatus;

    @Column(name = "policy_topics_json", columnDefinition = "TEXT")
    private String policyTopicsJson;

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
