package com.example.hospitalcrmbackend.leads.entity;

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

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "leads")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Lead {
    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false, updatable = false)
    private UUID organizationId;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;
    @Column(name = "last_name", length = 100)
    private String lastName;
    @Column(name = "lead_type", length = 30)
    private String leadType;
    @Column(length = 255)
    private String email;
    @Column(name = "mobile_number", nullable = false, length = 20)
    private String mobileNumber;
    @Column(name = "preferred_contact_method", length = 20)
    private String preferredContactMethod;
    @Column(name = "preferred_language", length = 50)
    private String preferredLanguage;
    @Column(name = "preferred_facility", length = 150)
    private String preferredFacility;
    @Column(name = "preferred_service", length = 150)
    private String preferredService;
    @Column(name = "enquiry_summary", columnDefinition = "text")
    private String enquirySummary;
    @Column(name = "lead_source", length = 50)
    private String leadSource;
    @Column(length = 150)
    private String campaign;
    @Column(name = "referral_details", length = 200)
    private String referralDetails;
    @Enumerated(EnumType.STRING)
    @Column(name = "lead_status", nullable = false, length = 30)
    private LeadStatus leadStatus;
    @Column(name = "owner_id")
    private Long ownerId;
    @Column(name = "team_id")
    private Long teamId;
    @Column(name = "assigned_to_user_id")
    private UUID assignedToUserId;
    @Column(name = "converted_contact_id")
    private UUID convertedContactId;
    @Column(name = "converted_at")
    private Instant convertedAt;
    @Column(name = "appointment_date")
    private LocalDate appointmentDate;

    @Column(name = "marketing_platform", length = 30)
    private String marketingPlatform;
    @Column(name = "platform_lead_id", length = 100)
    private String platformLeadId;
    @Column(name = "campaign_id", length = 100)
    private String campaignId;
    @Column(name = "ad_group_id", length = 100)
    private String adGroupId;
    @Column(name = "ad_id", length = 100)
    private String adId;
    @Column(name = "click_id", length = 255)
    private String clickId;
    @Column(name = "conversion_value", precision = 18, scale = 2)
    private BigDecimal conversionValue;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (id == null) id = UUID.randomUUID();
        if (leadStatus == null) leadStatus = LeadStatus.NEW;
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
