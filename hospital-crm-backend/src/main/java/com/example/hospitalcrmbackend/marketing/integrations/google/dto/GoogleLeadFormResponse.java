package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record GoogleLeadFormResponse(
        UUID campaignId,
        String googleAssetId,
        String googleResourceName,
        String status,
        String webhookHealth,
        Instant lastWebhookAt,
        String webhookUrl,
        long schemaVersion,
        Instant createdAt,
        String businessName,
        String headline,
        String description,
        String callToAction,
        String callToActionDescription,
        String privacyPolicyUrl,
        List<String> fields,
        List<String> customQuestions) { }
