package com.example.hospitalcrmbackend.marketing.integrations.meta.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name="meta_ad_sets")
public class MetaAdSet {
    @Id private UUID id;
    @Column(name="organization_id",nullable=false) private UUID organizationId;
    @Column(name="campaign_id",nullable=false) private UUID campaignId;
    @Column(name="external_ad_set_id",nullable=false) private String externalAdSetId;
    @Column(nullable=false) private String name;
    @Column(nullable=false) private String status;
    @Column(name="budget_type",nullable=false) private String budgetType;
    @Column(name="budget_amount",nullable=false) private long budgetAmount;
    @JdbcTypeCode(SqlTypes.JSON) @Column(nullable=false,columnDefinition="jsonb") private String targeting;
    @Column(name="start_time") private Instant startTime;
    @Column(name="end_time") private Instant endTime;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt;
    protected MetaAdSet() { }
    public MetaAdSet(UUID org, UUID campaignId, String externalId, String name, String status, String budgetType, long budgetAmount, String targeting, Instant startTime, Instant endTime) {
        this.id=UUID.randomUUID();this.organizationId=org;this.campaignId=campaignId;this.externalAdSetId=externalId;
        this.name=name;this.status=status;this.budgetType=budgetType;this.budgetAmount=budgetAmount;this.targeting=targeting;this.startTime=startTime;this.endTime=endTime;
    }
    @PrePersist void createTime(){createdAt=Instant.now();}
    public UUID getId(){return id;} public UUID getOrganizationId(){return organizationId;} public UUID getCampaignId(){return campaignId;}
    public String getExternalAdSetId(){return externalAdSetId;} public String getName(){return name;} public String getStatus(){return status;}
    public String getBudgetType(){return budgetType;} public long getBudgetAmount(){return budgetAmount;} public String getTargeting(){return targeting;}
    public Instant getStartTime(){return startTime;} public Instant getEndTime(){return endTime;} public Instant getCreatedAt(){return createdAt;}
    public void setStatus(String status){this.status=status;}
}
