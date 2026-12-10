package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record UpdateAdGroupRequest(
        @Size(max = 255, message = "Ad group name must be at most 255 characters")
        String name,

        @Positive(message = "cpcBidMicros must be positive")
        Long cpcBidMicros,

        @Pattern(regexp = "^(ENABLED|PAUSED|REMOVED)$", message = "status must be ENABLED, PAUSED, or REMOVED")
        String status
) {
}
