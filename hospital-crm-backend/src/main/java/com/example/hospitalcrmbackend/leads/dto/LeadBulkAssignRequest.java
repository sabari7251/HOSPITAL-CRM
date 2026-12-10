package com.example.hospitalcrmbackend.leads.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;
import java.util.UUID;

public record LeadBulkAssignRequest(
        @NotEmpty List<UUID> leadIds,
        UUID assignedToUserId
) {}
