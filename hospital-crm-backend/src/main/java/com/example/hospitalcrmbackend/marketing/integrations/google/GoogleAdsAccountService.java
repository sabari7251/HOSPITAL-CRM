package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingOAuthIntegration;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AccessibleCustomerResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CustomerAccountResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class GoogleAdsAccountService {

    private final GoogleAdsService googleAdsService;
    private final GoogleOAuthService googleOAuthService;
    private final GoogleAdsAccountRepository accountRepository;

    @Transactional(readOnly = true)
    public List<AccessibleCustomerResponse> listAccessibleAccounts(UUID organizationId) {
        googleOAuthService.requireConnectedIntegration(organizationId);
        List<String> customerIds = googleAdsService.listAccessibleCustomerIds(organizationId);
        List<AccessibleCustomerResponse> results = new ArrayList<>();
        for (String customerId : customerIds) {
            try {
                GoogleAdsService.CustomerDetails details = googleAdsService.getCustomerDetails(organizationId, customerId);
                results.add(new AccessibleCustomerResponse(
                        details.customerId(),
                        details.descriptiveName(),
                        details.currencyCode(),
                        details.timeZone(),
                        details.testAccount(),
                        details.managerAccount(),
                        details.status()
                ));
            } catch (GoogleAdsIntegrationException ex) {
                // Some accessible manager/unactivated accounts may not allow direct GAQL queries without login-customer-id
                log.debug("Skipping detailed fetch for accessible customer {}: {}", customerId, ex.getMessage());
                results.add(new AccessibleCustomerResponse(
                        customerId, null, null, null, false, false, "ACCESSIBLE_SUMMARY_ONLY"
                ));
            }
        }
        return results;
    }

    @Transactional(readOnly = true)
    public AccessibleCustomerResponse getCustomerDetails(UUID organizationId, String customerId) {
        googleOAuthService.requireConnectedIntegration(organizationId);
        GoogleAdsService.CustomerDetails details = googleAdsService.getCustomerDetails(organizationId, customerId);
        return new AccessibleCustomerResponse(
                details.customerId(),
                details.descriptiveName(),
                details.currencyCode(),
                details.timeZone(),
                details.testAccount(),
                details.managerAccount(),
                details.status()
        );
    }

    @Transactional
    public CustomerAccountResponse selectCustomerAccount(UUID organizationId, String rawCustomerId) {
        MarketingOAuthIntegration integration = googleOAuthService.requireConnectedIntegration(organizationId);
        String customerId = rawCustomerId.replace("-", "").trim();

        GoogleAdsService.CustomerDetails details = googleAdsService.getCustomerDetails(organizationId, customerId);

        List<GoogleAdsAccount> existingAccounts = accountRepository.findAllByOrganizationId(organizationId);
        for (GoogleAdsAccount acc : existingAccounts) {
            if (!acc.getCustomerId().equals(customerId) && acc.isSelected()) {
                acc.setSelected(false);
                accountRepository.save(acc);
            }
        }

        GoogleAdsAccount account = accountRepository.findByOrganizationIdAndCustomerId(organizationId, customerId)
                .orElseGet(() -> GoogleAdsAccount.builder()
                        .organizationId(organizationId)
                        .integrationId(integration.getId())
                        .customerId(customerId)
                        .build());

        account.setIntegrationId(integration.getId());
        account.setDescriptiveName(details.descriptiveName());
        account.setCurrencyCode(details.currencyCode());
        account.setTimeZone(details.timeZone());
        account.setTestAccount(details.testAccount());
        account.setManagerAccount(details.managerAccount());
        account.setAccountStatus(details.status());
        account.setSelected(true);
        account.setLastSyncedAt(Instant.now());

        GoogleAdsAccount saved = accountRepository.save(account);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public CustomerAccountResponse getCurrentSelectedAccount(UUID organizationId) {
        GoogleAdsAccount account = requireSelectedAccount(organizationId);
        return toResponse(account);
    }

    @Transactional(readOnly = true)
    public GoogleAdsAccount requireSelectedAccount(UUID organizationId) {
        googleOAuthService.requireConnectedIntegration(organizationId);
        return accountRepository.findByOrganizationIdAndSelectedTrue(organizationId)
                .orElseThrow(() -> new GoogleAdsIntegrationException(
                        HttpStatus.PRECONDITION_FAILED,
                        "GOOGLE_ADS_ACCOUNT_NOT_SELECTED",
                        "No Google Ads customer account is selected for this organization."
                ));
    }

    @Transactional
    public CustomerAccountResponse refreshCurrentAccountStatus(UUID organizationId) {
        GoogleAdsAccount account = requireSelectedAccount(organizationId);
        GoogleAdsService.CustomerDetails details = googleAdsService.getCustomerDetails(organizationId, account.getCustomerId());
        account.setDescriptiveName(details.descriptiveName());
        account.setCurrencyCode(details.currencyCode());
        account.setTimeZone(details.timeZone());
        account.setTestAccount(details.testAccount());
        account.setManagerAccount(details.managerAccount());
        account.setAccountStatus(details.status());
        account.setLastSyncedAt(Instant.now());
        return toResponse(accountRepository.save(account));
    }

    private CustomerAccountResponse toResponse(GoogleAdsAccount account) {
        return new CustomerAccountResponse(
                account.getId(),
                account.getOrganizationId(),
                account.getCustomerId(),
                account.getDescriptiveName(),
                account.getCurrencyCode(),
                account.getTimeZone(),
                account.isTestAccount(),
                account.isManagerAccount(),
                account.getAccountStatus(),
                account.isSelected(),
                account.getLastSyncedAt()
        );
    }
}
