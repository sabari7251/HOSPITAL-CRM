package com.example.hospitalcrmbackend.marketing.approvals.dto;

public record ApprovalDecisionRequest(
        String reviewedBy,
        String reason
) {}
