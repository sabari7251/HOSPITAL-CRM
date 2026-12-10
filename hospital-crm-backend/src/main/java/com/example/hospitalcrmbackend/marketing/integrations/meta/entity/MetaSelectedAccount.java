package com.example.hospitalcrmbackend.marketing.integrations.meta.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name="meta_selected_accounts", uniqueConstraints=@UniqueConstraint(name="uq_meta_selected_org", columnNames="organization_id"))
public class MetaSelectedAccount {
    @Id private UUID id;
    @Column(name="organization_id",nullable=false) private UUID organizationId;
    @Column(name="connection_id",nullable=false) private UUID connectionId;
    @Column(name="external_ad_account_id",nullable=false) private String adAccountId;
    @Column(name="page_id") private String pageId;
    @Column(name="instagram_account_id") private String instagramAccountId;
    @Column(name="currency_code",length=16) private String currencyCode;
    @Column(name="updated_at",nullable=false) private Instant updatedAt;
    protected MetaSelectedAccount() { }
    public MetaSelectedAccount(UUID organizationId, UUID connectionId, String adAccountId, String pageId, String instagramAccountId, String currencyCode) {
        this.id=UUID.randomUUID(); this.organizationId=organizationId; this.connectionId=connectionId;
        this.adAccountId=adAccountId; this.pageId=pageId; this.instagramAccountId=instagramAccountId; this.currencyCode=currencyCode; this.updatedAt=Instant.now();
    }
    @PrePersist @PreUpdate void updateTime(){updatedAt=Instant.now();}
    public UUID getId(){return id;} public UUID getOrganizationId(){return organizationId;} public UUID getConnectionId(){return connectionId;}
    public String getAdAccountId(){return adAccountId;} public String getPageId(){return pageId;} public String getInstagramAccountId(){return instagramAccountId;} public String getCurrencyCode(){return currencyCode;}
}
