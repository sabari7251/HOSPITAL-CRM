package com.example.hospitalcrmbackend.marketing.approvals.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Map;
import java.util.UUID;

public record AdApprovalSubmitRequest(
        @NotBlank String provider,
        @NotBlank String requestType,
        UUID campaignId,
        UUID parentGroupId,
        String campaignName,
        String groupName,
        @NotBlank String adName,
        String previewImageUrl,
        String requestedBy,
        @NotNull Map<String, Object> payload
) {}
