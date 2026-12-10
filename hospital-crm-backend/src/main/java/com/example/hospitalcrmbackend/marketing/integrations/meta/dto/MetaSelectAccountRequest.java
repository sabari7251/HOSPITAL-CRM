package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

import jakarta.validation.constraints.NotBlank;

public record MetaSelectAccountRequest(@NotBlank String adAccountId, String pageId, String instagramAccountId) { }
