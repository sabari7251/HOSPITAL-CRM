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
@Table(name = "google_ads_accounts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoogleAdsAccount {

    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "integration_id", nullable = false)
    private UUID integrationId;

    @Column(name = "customer_id", nullable = false, length = 32)
    private String customerId;

    @Column(name = "descriptive_name")
    private String descriptiveName;

    @Column(name = "currency_code", length = 16)
    private String currencyCode;

    @Column(name = "time_zone", length = 64)
    private String timeZone;

    @Column(name = "test_account", nullable = false)
    private boolean testAccount;

    @Column(name = "manager_account", nullable = false)
    private boolean managerAccount;

    @Column(name = "account_status", nullable = false, length = 32)
    private String accountStatus;

    @Column(name = "is_selected", nullable = false)
    private boolean selected;

    @Column(name = "last_synced_at")
    private Instant lastSyncedAt;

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
