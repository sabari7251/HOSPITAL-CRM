package com.example.hospitalcrmbackend.marketing.integrations.meta.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name="meta_campaigns")
public class MetaCampaign {
    @Id private UUID id;
    @Column(name="organization_id",nullable=false) private UUID organizationId;
    @Column(name="ad_account_id",nullable=false) private UUID adAccountId;
    @Column(name="external_campaign_id",nullable=false) private String externalCampaignId;
    @Column(nullable=false) private String name;
    @Column(nullable=false) private String objective;
    @Column(nullable=false) private String status;
    @JdbcTypeCode(SqlTypes.JSON) @Column(name="special_ad_categories",nullable=false,columnDefinition="jsonb") private String specialAdCategories="[]";
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt;
    @Column(name="updated_at",nullable=false) private Instant updatedAt;
    protected MetaCampaign() { }
    public MetaCampaign(UUID org, UUID accountId, String externalId, String name, String objective, String status) {
        this.id=UUID.randomUUID(); this.organizationId=org; this.adAccountId=accountId;
        this.externalCampaignId=externalId; this.name=name; this.objective=objective; this.status=status;
    }
    @PrePersist void createTime(){createdAt=Instant.now();updatedAt=createdAt;}
    @PreUpdate void updateTime(){updatedAt=Instant.now();}
    public UUID getId(){return id;} public UUID getOrganizationId(){return organizationId;} public UUID getAdAccountId(){return adAccountId;}
    public String getExternalCampaignId(){return externalCampaignId;} public String getName(){return name;} public String getObjective(){return objective;} public String getStatus(){return status;}
    public void setStatus(String status){this.status=status;}
}
