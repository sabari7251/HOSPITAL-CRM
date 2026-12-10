package com.example.hospitalcrmbackend.leads.dto;

import java.util.UUID;

public record LeadAssignRequest(UUID assignedToUserId) {}
