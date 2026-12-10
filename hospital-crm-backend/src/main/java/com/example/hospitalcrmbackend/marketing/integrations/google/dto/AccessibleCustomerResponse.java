package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

public record AccessibleCustomerResponse(
        String customerId,
        String descriptiveName,
        String currencyCode,
        String timeZone,
        boolean testAccount,
        boolean managerAccount,
        String accountStatus
) {
}
