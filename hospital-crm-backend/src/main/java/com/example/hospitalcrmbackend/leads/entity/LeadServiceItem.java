package com.example.hospitalcrmbackend.leads.entity;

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

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "lead_services")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeadServiceItem {

    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false, updatable = false)
    private UUID organizationId;

    @Column(name = "lead_id", nullable = false)
    private UUID leadId;

    @Column(name = "service_id", length = 100)
    private String serviceId;

    @Column(name = "service_name", nullable = false, length = 150)
    private String serviceName;

    @Column(length = 100)
    private String category;

    @Column(name = "enquiry_notes", columnDefinition = "text")
    private String enquiryNotes;

    @Column(name = "estimated_value", precision = 18, scale = 2)
    private BigDecimal estimatedValue;

    @Column(nullable = false, length = 32)
    @Builder.Default
    private String status = "REQUESTED";

    @Column(name = "added_by_user_id")
    private UUID addedByUserId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (id == null) id = UUID.randomUUID();
        if (status == null) status = "REQUESTED";
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
