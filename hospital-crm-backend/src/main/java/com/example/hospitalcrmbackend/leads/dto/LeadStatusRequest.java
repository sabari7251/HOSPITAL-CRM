package com.example.hospitalcrmbackend.leads.dto;

import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record LeadStatusRequest(
        @NotNull LeadStatus leadStatus,
        @NotBlank(message = "A reason is required for every lead stage transition.") String reason,
        String changedBy,
        LocalDate appointmentDate
) {}
