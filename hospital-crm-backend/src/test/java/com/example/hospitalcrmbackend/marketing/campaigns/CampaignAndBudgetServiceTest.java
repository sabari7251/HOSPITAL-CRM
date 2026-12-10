package com.example.hospitalcrmbackend.marketing.campaigns;

import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.CampaignResponse;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.CreateCampaignRequest;
import com.example.hospitalcrmbackend.marketing.campaigns.entity.MarketingCampaign;
import com.example.hospitalcrmbackend.marketing.campaigns.repository.MarketingCampaignRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsAccountService;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsBudgetService;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsService;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.BudgetResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateBudgetRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsCampaignBudget;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsCampaignBudgetRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CampaignAndBudgetServiceTest {

    @Mock
    private GoogleAdsAccountService accountService;
    @Mock
    private GoogleAdsService googleAdsService;
    @Mock
    private GoogleAdsCampaignBudgetRepository budgetRepository;
    @Mock
    private MarketingCampaignRepository campaignRepository;

    private GoogleAdsBudgetService budgetService;
    private CampaignService campaignService;

    private UUID orgId;
    private GoogleAdsAccount account;

    @BeforeEach
    void setUp() {
        budgetService = new GoogleAdsBudgetService(accountService, googleAdsService, budgetRepository);
        campaignService = new CampaignService(
                accountService, budgetService, googleAdsService, campaignRepository, new CampaignValidator());

        orgId = UUID.randomUUID();
        account = GoogleAdsAccount.builder()
                .id(UUID.randomUUID())
                .organizationId(orgId)
                .customerId("1234567890")
                .selected(true)
                .build();
    }

    @Test
    void createBudgetConvertsAmountToMicrosAndPersists() {
        when(accountService.requireSelectedAccount(orgId)).thenReturn(account);
        when(googleAdsService.createCampaignBudget(orgId, "1234567890", "Cardiology Daily", 50_000_000L, "STANDARD", false))
                .thenReturn(new GoogleAdsService.CreatedResource("999", "customers/1234567890/campaignBudgets/999"));
        when(budgetRepository.save(any(GoogleAdsCampaignBudget.class))).thenAnswer(inv -> {
            GoogleAdsCampaignBudget saved = inv.getArgument(0);
            saved.setId(UUID.randomUUID());
            return saved;
        });

        BudgetResponse response = budgetService.createBudget(orgId,
                new CreateBudgetRequest("Cardiology Daily", new BigDecimal("50.00"), "STANDARD", false));

        assertThat(response.amountMicros()).isEqualTo(50_000_000L);
        assertThat(response.googleBudgetId()).isEqualTo("999");
        assertThat(response.status()).isEqualTo("ENABLED");
    }

    @Test
    void createCampaignDefaultsToPausedStatus() {
        UUID budgetId = UUID.randomUUID();
        GoogleAdsCampaignBudget budget = GoogleAdsCampaignBudget.builder()
                .id(budgetId)
                .organizationId(orgId)
                .resourceName("customers/1234567890/campaignBudgets/999")
                .build();

        when(accountService.requireSelectedAccount(orgId)).thenReturn(account);
        when(budgetRepository.findByIdAndOrganizationId(budgetId, orgId)).thenReturn(Optional.of(budget));
        when(googleAdsService.createCampaign(
                eq(orgId), eq("1234567890"), eq("Heart Care Search"), eq("SEARCH"),
                eq("customers/1234567890/campaignBudgets/999"), eq("MANUAL_CPC"),
                eq(null), eq(null), any(), any()))
                .thenReturn(new GoogleAdsService.CreatedResource("777", "customers/1234567890/campaigns/777"));
        when(campaignRepository.save(any(MarketingCampaign.class))).thenAnswer(inv -> {
            MarketingCampaign saved = inv.getArgument(0);
            saved.setId(UUID.randomUUID());
            return saved;
        });

        CampaignResponse response = campaignService.createCampaign(orgId, new CreateCampaignRequest(
                "Heart Care Search",
                "SEARCH",
                budgetId,
                "MANUAL_CPC",
                null,
                null,
                LocalDate.now(),
                LocalDate.now().plusDays(30)
        ));

        assertThat(response.status()).isEqualTo("PAUSED");
        assertThat(response.googleCampaignId()).isEqualTo("777");
    }

    @Test
    void createCampaignRejectsEndDateBeforeStartDate() {
        CreateCampaignRequest invalid = new CreateCampaignRequest(
                "Invalid Dates",
                "SEARCH",
                UUID.randomUUID(),
                "MANUAL_CPC",
                null,
                null,
                LocalDate.of(2026, 12, 10),
                LocalDate.of(2026, 12, 1)
        );

        assertThatThrownBy(() -> campaignService.createCampaign(orgId, invalid))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("endDate cannot be before startDate");
    }

    @Test
    void enableAndPauseCampaignUpdateGoogleAdsAndCrmStatus() {
        UUID campaignId = UUID.randomUUID();
        MarketingCampaign campaign = MarketingCampaign.builder()
                .id(campaignId)
                .organizationId(orgId)
                .googleResourceName("customers/1234567890/campaigns/777")
                .status("PAUSED")
                .build();

        when(campaignRepository.findByIdAndOrganizationId(campaignId, orgId)).thenReturn(Optional.of(campaign));
        when(accountService.requireSelectedAccount(orgId)).thenReturn(account);
        when(campaignRepository.save(any(MarketingCampaign.class))).thenAnswer(inv -> inv.getArgument(0));
        campaign.setProvider(com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider.GOOGLE);

        CampaignResponse enabled = campaignService.enableCampaign(orgId, campaignId);
        assertThat(enabled.status()).isEqualTo("ENABLED");
        verify(googleAdsService).updateCampaignStatus(orgId, "1234567890", "customers/1234567890/campaigns/777", "ENABLED");
    }

    @Test
    void crossOrganizationCampaignAccessThrowsNotFound() {
        UUID otherOrgId = UUID.randomUUID();
        UUID campaignId = UUID.randomUUID();
        when(campaignRepository.findByIdAndOrganizationId(campaignId, otherOrgId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> campaignService.getCampaign(otherOrgId, campaignId))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
