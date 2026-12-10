package com.example.hospitalcrmbackend.marketing.approvals.entity;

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
@Table(name = "ad_approval_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdApprovalRequest {
    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false, updatable = false)
    private UUID organizationId;

    @Column(nullable = false, length = 20)
    private String provider;

    @Column(name = "request_type", nullable = false, length = 40)
    private String requestType;

    @Column(name = "campaign_id")
    private UUID campaignId;

    @Column(name = "parent_group_id")
    private UUID parentGroupId;

    @Column(name = "campaign_name", length = 255)
    private String campaignName;

    @Column(name = "group_name", length = 255)
    private String groupName;

    @Column(name = "ad_name", nullable = false, length = 255)
    private String adName;

    @Column(name = "preview_image_url", columnDefinition = "text")
    private String previewImageUrl;

    @Column(name = "payload_json", nullable = false, columnDefinition = "text")
    private String payloadJson;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(name = "requested_by", length = 150)
    private String requestedBy;

    @Column(name = "reviewed_by", length = 150)
    private String reviewedBy;

    @Column(name = "rejection_reason", columnDefinition = "text")
    private String rejectionReason;

    @Column(name = "created_resource_id", length = 255)
    private String createdResourceId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @PrePersist
    void onCreate() {
        if (id == null) id = UUID.randomUUID();
        if (status == null) status = "PENDING_APPROVAL";
        if (createdAt == null) createdAt = Instant.now();
    }
}
