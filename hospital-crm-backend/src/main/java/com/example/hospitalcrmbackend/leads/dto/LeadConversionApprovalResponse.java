package com.example.hospitalcrmbackend.leads.dto;

import com.example.hospitalcrmbackend.leads.entity.LeadStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record LeadConversionApprovalResponse(
        UUID id,
        UUID leadId,
        String leadName,
        String mobileNumber,
        String email,
        String preferredService,
        String assignedToUserName,
        LeadStatus currentStatus,
        String requestReason,
        String status,
        String requestedBy,
        String reviewedBy,
        String reviewNote,
        Instant createdAt,
        Instant reviewedAt,
        List<LeadStageHistoryResponse> stageHistory
) {}
