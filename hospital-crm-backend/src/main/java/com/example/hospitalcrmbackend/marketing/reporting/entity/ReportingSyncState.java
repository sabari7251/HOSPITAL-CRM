package com.example.hospitalcrmbackend.marketing.reporting.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity @Table(name="marketing_reporting_syncs")
public class ReportingSyncState {
    @Id private UUID id;
    @Column(name="organization_id",nullable=false) private UUID organizationId;
    @Column(nullable=false,length=32) private String provider;
    @Column(name="account_id",nullable=false,length=128) private String accountId;
    @Column(nullable=false,length=24) private String status;
    @Column(name="range_start",nullable=false) private LocalDate rangeStart;
    @Column(name="range_end",nullable=false) private LocalDate rangeEnd;
    @Column(name="started_at",nullable=false) private Instant startedAt;
    @Column(name="completed_at") private Instant completedAt;
    @Column(name="records_synced",nullable=false) private int recordsSynced;
    @Column(name="error_message",columnDefinition="text") private String errorMessage;
    protected ReportingSyncState() { }
    public ReportingSyncState(UUID org,String provider,String accountId,LocalDate from,LocalDate to) {
        this.id=UUID.randomUUID();this.organizationId=org;this.provider=provider;this.accountId=accountId;
        this.rangeStart=from;this.rangeEnd=to;this.status="RUNNING";this.startedAt=Instant.now();this.recordsSynced=0;
    }
    public void complete(int count){status="SUCCESS";recordsSynced=count;completedAt=Instant.now();errorMessage=null;}
    public void fail(String error){status="FAILED";completedAt=Instant.now();errorMessage=error;}
    public void begin(LocalDate from,LocalDate to){status="RUNNING";rangeStart=from;rangeEnd=to;startedAt=Instant.now();completedAt=null;recordsSynced=0;errorMessage=null;}
    public UUID getId(){return id;} public UUID getOrganizationId(){return organizationId;} public String getProvider(){return provider;}
    public String getAccountId(){return accountId;} public String getStatus(){return status;} public LocalDate getRangeStart(){return rangeStart;}
    public LocalDate getRangeEnd(){return rangeEnd;} public Instant getStartedAt(){return startedAt;} public Instant getCompletedAt(){return completedAt;}
    public int getRecordsSynced(){return recordsSynced;} public String getErrorMessage(){return errorMessage;}
}
