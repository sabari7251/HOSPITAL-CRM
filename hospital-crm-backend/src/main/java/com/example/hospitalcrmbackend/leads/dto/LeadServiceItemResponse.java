package com.example.hospitalcrmbackend.leads.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record LeadServiceItemResponse(
        UUID id,
        UUID leadId,
        String serviceId,
        String serviceName,
        String category,
        String enquiryNotes,
        BigDecimal estimatedValue,
        String status,
        UUID addedByUserId,
        Instant createdAt,
        Instant updatedAt
) {}
