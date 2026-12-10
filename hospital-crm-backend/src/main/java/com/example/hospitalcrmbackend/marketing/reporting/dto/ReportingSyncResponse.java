package com.example.hospitalcrmbackend.marketing.reporting.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ReportingSyncResponse(UUID id,UUID organizationId,String provider,String accountId,String status,
                                    LocalDate from,LocalDate to,Instant startedAt,Instant completedAt,
                                    int recordsSynced,String errorMessage) { }
