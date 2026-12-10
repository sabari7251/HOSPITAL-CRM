package com.example.hospitalcrmbackend.leads.dto;

import com.example.hospitalcrmbackend.leads.entity.LeadStatus;

import java.time.Instant;
import java.util.UUID;

public record LeadStageHistoryResponse(
        UUID id,
        UUID leadId,
        LeadStatus fromStatus,
        LeadStatus toStatus,
        String reason,
        String changedBy,
        Instant createdAt
) {}
