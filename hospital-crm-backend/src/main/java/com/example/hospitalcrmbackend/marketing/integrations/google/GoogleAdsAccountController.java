package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AccessibleCustomerResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CustomerAccountResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.SelectCustomerAccountRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/marketing/google/accounts")
@RequiredArgsConstructor
public class GoogleAdsAccountController {

    private final GoogleAdsAccountService accountService;
    private final OrganizationContext organizationContext;

    @GetMapping("/accessible")
    public ResponseEntity<List<AccessibleCustomerResponse>> listAccessibleAccounts() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(accountService.listAccessibleAccounts(organizationId));
    }

    @GetMapping("/{customerId}")
    public ResponseEntity<AccessibleCustomerResponse> getCustomerDetails(@PathVariable String customerId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(accountService.getCustomerDetails(organizationId, customerId));
    }

    @PostMapping("/select")
    public ResponseEntity<CustomerAccountResponse> selectAccount(@Valid @RequestBody SelectCustomerAccountRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(accountService.selectCustomerAccount(organizationId, request.customerId()));
    }

    @GetMapping("/current")
    public ResponseEntity<CustomerAccountResponse> getCurrentAccount() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(accountService.getCurrentSelectedAccount(organizationId));
    }

    @PostMapping("/current/sync")
    public ResponseEntity<CustomerAccountResponse> syncCurrentAccount() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(accountService.refreshCurrentAccountStatus(organizationId));
    }
}
