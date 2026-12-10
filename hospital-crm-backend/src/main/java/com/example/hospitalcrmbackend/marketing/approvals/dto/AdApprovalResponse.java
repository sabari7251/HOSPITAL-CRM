package com.example.hospitalcrmbackend.marketing.approvals.dto;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public record AdApprovalResponse(
        UUID id,
        String provider,
        String requestType,
        UUID campaignId,
        UUID parentGroupId,
        String campaignName,
        String groupName,
        String adName,
        String previewImageUrl,
        Map<String, Object> payload,
        String status,
        String requestedBy,
        String reviewedBy,
        String rejectionReason,
        String createdResourceId,
        Instant createdAt,
        Instant reviewedAt
) {}
