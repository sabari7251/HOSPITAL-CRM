package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.Map;

public record CreateMetaAdSetRequest(
        @NotBlank @Size(max = 255) String adSetName,
        @NotNull @DecimalMin(value = "0.01") BigDecimal dailyBudget,
        @NotNull Map<String, Object> targeting,
        @NotBlank @Size(max = 80) String optimizationGoal
) {}
