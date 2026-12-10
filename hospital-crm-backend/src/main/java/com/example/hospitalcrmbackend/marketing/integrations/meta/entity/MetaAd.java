package com.example.hospitalcrmbackend.marketing.integrations.meta.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name="meta_ads")
public class MetaAd {
    @Id private UUID id;
    @Column(name="organization_id",nullable=false) private UUID organizationId;
    @Column(name="ad_set_id",nullable=false) private UUID adSetId;
    @Column(name="external_ad_id",nullable=false) private String externalAdId;
    @Column(name="external_creative_id") private String externalCreativeId;
    @Column(nullable=false) private String name;
    @Column(nullable=false) private String status;
    @JdbcTypeCode(SqlTypes.JSON) @Column(columnDefinition="jsonb") private String creative;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt;
    protected MetaAd() { }
    public MetaAd(UUID org, UUID adSetId, String externalId, String creativeId, String name, String status, String creative) {
        this.id=UUID.randomUUID();this.organizationId=org;this.adSetId=adSetId;this.externalAdId=externalId;
        this.externalCreativeId=creativeId;this.name=name;this.status=status;this.creative=creative;
    }
    @PrePersist void createTime(){createdAt=Instant.now();}
    public UUID getId(){return id;} public UUID getOrganizationId(){return organizationId;} public UUID getAdSetId(){return adSetId;}
    public String getExternalAdId(){return externalAdId;} public String getExternalCreativeId(){return externalCreativeId;} public String getName(){return name;} public String getStatus(){return status;}
    public String getCreative(){return creative;} public Instant getCreatedAt(){return createdAt;}
    public void setStatus(String status){this.status=status;}
}
