package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record AddLocationCriteriaRequest(
        @NotEmpty(message = "locations list cannot be empty")
        @Valid
        List<LocationTargetItem> locations
) {
    public record LocationTargetItem(
            @NotNull(message = "geoTargetConstantId is required")
            @Positive(message = "geoTargetConstantId must be positive")
            Long geoTargetConstantId,
            String locationName,
            boolean negative
    ) {
    }
}
