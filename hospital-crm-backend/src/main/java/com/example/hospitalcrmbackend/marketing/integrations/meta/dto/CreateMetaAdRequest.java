package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateMetaAdRequest(
        @NotBlank @Size(max = 255) String adName,
        @NotBlank @Size(max = 5000) String primaryText,
        @NotBlank @Size(max = 2000) String headline,
        @Size(max = 2048) String linkUrl,
        @Size(max = 2048) String imageUrl,
        @Size(max = 255) String imageHash,
        @NotBlank @Size(max = 80) String callToActionType,
        @Size(max = 128) String leadFormId
) {}
