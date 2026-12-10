package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record SelectCustomerAccountRequest(
        @NotBlank(message = "customerId is required")
        @Pattern(regexp = "^\\d{3}-?\\d{3}-?\\d{4}$", message = "customerId must be a valid 10-digit Google Ads customer ID")
        String customerId
) {
}
