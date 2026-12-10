package com.example.hospitalcrmbackend.marketing.integrations.meta.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "meta_lead_forms")
@Getter
@Setter
@NoArgsConstructor
public class MetaLeadForm {

    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false, updatable = false)
    private UUID organizationId;

    @Column(name = "page_id", nullable = false, length = 128)
    private String pageId;

    @Column(name = "external_form_id", nullable = false, length = 128)
    private String externalFormId;

    @Column(name = "meta_campaign_id")
    private UUID metaCampaignId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, length = 32)
    private String status = "ACTIVE";

    @Column(nullable = false, length = 32)
    private String locale = "EN_US";

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private String questions = "[]";

    @Column(name = "privacy_policy_url", nullable = false, columnDefinition = "text")
    private String privacyPolicyUrl;

    @Column(name = "follow_up_action_url", columnDefinition = "text")
    private String followUpActionUrl;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public MetaLeadForm(UUID organizationId, String pageId, String externalFormId, UUID metaCampaignId,
                        String name, String status, String locale, String questions,
                        String privacyPolicyUrl, String followUpActionUrl) {
        this.id = UUID.randomUUID();
        this.organizationId = organizationId;
        this.pageId = pageId;
        this.externalFormId = externalFormId;
        this.metaCampaignId = metaCampaignId;
        this.name = name;
        this.status = status;
        this.locale = locale;
        this.questions = questions;
        this.privacyPolicyUrl = privacyPolicyUrl;
        this.followUpActionUrl = followUpActionUrl;
    }

    @PrePersist
    void onCreate() {
        if (id == null) id = UUID.randomUUID();
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
