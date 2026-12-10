package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreateResponsiveDisplayAdRequest(
        @NotEmpty List<String> headlines,
        @NotBlank String longHeadline,
        @NotEmpty List<String> descriptions,
        @NotBlank String businessName,
        @NotEmpty List<String> finalUrls,
        @NotBlank String imageAssetResourceName,
        @Size(max = 32) String status
) {}
