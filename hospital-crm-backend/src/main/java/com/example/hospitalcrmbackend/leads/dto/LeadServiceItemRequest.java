package com.example.hospitalcrmbackend.leads.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record LeadServiceItemRequest(
        @Size(max = 100) String serviceId,
        @NotBlank @Size(max = 150) String serviceName,
        @Size(max = 100) String category,
        String enquiryNotes,
        @DecimalMin("0.0") BigDecimal estimatedValue,
        @Size(max = 32) String status,
        UUID addedByUserId
) {}
