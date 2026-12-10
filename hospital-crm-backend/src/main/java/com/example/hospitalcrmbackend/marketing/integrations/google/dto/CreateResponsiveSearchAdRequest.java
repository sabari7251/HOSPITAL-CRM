package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreateResponsiveSearchAdRequest(
        @NotEmpty(message = "At least 3 headlines are required")
        @Size(min = 3, max = 15, message = "Responsive Search Ads require between 3 and 15 headlines")
        List<String> headlines,

        @NotEmpty(message = "At least 2 descriptions are required")
        @Size(min = 2, max = 4, message = "Responsive Search Ads require between 2 and 4 descriptions")
        List<String> descriptions,

        @NotEmpty(message = "At least one finalUrl is required")
        List<String> finalUrls,

        @Size(max = 15, message = "path1 must be at most 15 characters")
        String path1,

        @Size(max = 15, message = "path2 must be at most 15 characters")
        String path2,

        @Pattern(regexp = "^(ENABLED|PAUSED)$", message = "status must be ENABLED or PAUSED")
        String status
) {
}
