package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateBudgetRequest(
        @NotBlank(message = "Budget name is required")
        @Size(max = 255, message = "Budget name must be at most 255 characters")
        String name,

        @NotNull(message = "dailyAmount is required")
        @DecimalMin(value = "0.01", message = "dailyAmount must be greater than 0")
        BigDecimal dailyAmount,

        @Pattern(regexp = "^(STANDARD|ACCELERATED)$", message = "deliveryMethod must be STANDARD or ACCELERATED")
        String deliveryMethod,

        Boolean explicitlyShared
) {
}
