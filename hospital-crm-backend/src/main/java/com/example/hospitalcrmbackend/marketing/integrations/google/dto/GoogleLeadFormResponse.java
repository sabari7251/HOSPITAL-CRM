package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import java.time.Instant;
import java.util.UUID;

public record GoogleLeadFormResponse(UUID campaignId, String googleAssetId, String googleResourceName,
                                     String status, String webhookHealth, Instant lastWebhookAt,
                                     String webhookUrl, long schemaVersion, Instant createdAt) { }
