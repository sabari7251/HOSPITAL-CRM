package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingOAuthIntegration;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AccessibleCustomerResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CustomerAccountResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GoogleAdsAccountServiceTest {

    @Mock
    private GoogleAdsService googleAdsService;
    @Mock
    private GoogleOAuthService googleOAuthService;
    @Mock
    private GoogleAdsAccountRepository accountRepository;

    private GoogleAdsAccountService accountService;
    private UUID orgId;
    private MarketingOAuthIntegration connectedIntegration;

    @BeforeEach
    void setUp() {
        accountService = new GoogleAdsAccountService(googleAdsService, googleOAuthService, accountRepository);
        orgId = UUID.randomUUID();
        connectedIntegration = MarketingOAuthIntegration.builder()
                .id(UUID.randomUUID())
                .organizationId(orgId)
                .provider(MarketingProvider.GOOGLE)
                .status(OAuthIntegrationStatus.CONNECTED)
                .build();
    }

    @Test
    void listAccessibleAccountsIncludesGoogleAdsTestAccountMetadata() {
        when(googleOAuthService.requireConnectedIntegration(orgId)).thenReturn(connectedIntegration);
        when(googleAdsService.listAccessibleCustomerIds(orgId)).thenReturn(List.of("1234567890"));
        when(googleAdsService.getCustomerDetails(orgId, "1234567890"))
                .thenReturn(new GoogleAdsService.CustomerDetails(
                        "1234567890", "Hospital Test Account", "USD", "America/New_York", true, false, "ENABLED"));

        List<AccessibleCustomerResponse> accounts = accountService.listAccessibleAccounts(orgId);

        assertThat(accounts).hasSize(1);
        assertThat(accounts.getFirst().customerId()).isEqualTo("1234567890");
        assertThat(accounts.getFirst().testAccount()).isTrue();
        assertThat(accounts.getFirst().descriptiveName()).isEqualTo("Hospital Test Account");
    }

    @Test
    void selectCustomerAccountAssociatesAccountWithOrganization() {
        when(googleOAuthService.requireConnectedIntegration(orgId)).thenReturn(connectedIntegration);
        when(googleAdsService.getCustomerDetails(orgId, "1234567890"))
                .thenReturn(new GoogleAdsService.CustomerDetails(
                        "1234567890", "Hospital Test Account", "USD", "America/New_York", true, false, "ENABLED"));
        when(accountRepository.findAllByOrganizationId(orgId)).thenReturn(List.of());
        when(accountRepository.findByOrganizationIdAndCustomerId(orgId, "1234567890")).thenReturn(Optional.empty());
        when(accountRepository.save(any(GoogleAdsAccount.class))).thenAnswer(inv -> {
            GoogleAdsAccount saved = inv.getArgument(0);
            saved.setId(UUID.randomUUID());
            return saved;
        });

        CustomerAccountResponse response = accountService.selectCustomerAccount(orgId, "123-456-7890");

        assertThat(response.customerId()).isEqualTo("1234567890");
        assertThat(response.selected()).isTrue();
        assertThat(response.testAccount()).isTrue();
        assertThat(response.organizationId()).isEqualTo(orgId);
    }

    @Test
    void requireSelectedAccountThrowsPreconditionFailedWhenNoneSelected() {
        when(googleOAuthService.requireConnectedIntegration(orgId)).thenReturn(connectedIntegration);
        when(accountRepository.findByOrganizationIdAndSelectedTrue(orgId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> accountService.requireSelectedAccount(orgId))
                .isInstanceOf(GoogleAdsIntegrationException.class)
                .satisfies(ex -> assertThat(((GoogleAdsIntegrationException) ex).getStatus())
                        .isEqualTo(HttpStatus.PRECONDITION_FAILED));
    }
}
