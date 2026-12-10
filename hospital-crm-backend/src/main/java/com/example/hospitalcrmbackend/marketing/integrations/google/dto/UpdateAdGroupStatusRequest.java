package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateAdGroupStatusRequest(
        @NotBlank(message = "status is required")
        @Pattern(regexp = "^(ENABLED|PAUSED|REMOVED)$", message = "status must be ENABLED, PAUSED, or REMOVED")
        String status
) {
}
