package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;
import jakarta.validation.constraints.NotBlank;
public record MetaCampaignStatusRequest(@NotBlank String status) { }
