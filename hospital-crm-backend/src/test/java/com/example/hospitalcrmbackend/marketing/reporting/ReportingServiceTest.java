package com.example.hospitalcrmbackend.marketing.reporting;

import com.example.hospitalcrmbackend.leads.entity.Lead;
import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import com.example.hospitalcrmbackend.leads.repository.LeadRepository;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingOAuthIntegration;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus;
import com.example.hospitalcrmbackend.marketing.auth.repository.MarketingOAuthIntegrationRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsService;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleOAuthService;
import com.example.hospitalcrmbackend.marketing.integrations.google.config.GoogleAdsProperties;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAccountRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.MetaIntegrationService;
import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaSelectedAccount;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaSelectedAccountRepository;
import com.example.hospitalcrmbackend.marketing.reporting.config.ReportingMetricsProperties;
import com.example.hospitalcrmbackend.marketing.reporting.entity.CampaignDailyMetric;
import com.example.hospitalcrmbackend.marketing.reporting.entity.ReportingSyncState;
import com.example.hospitalcrmbackend.marketing.reporting.repository.CampaignDailyMetricRepository;
import com.example.hospitalcrmbackend.marketing.reporting.repository.ReportingSyncStateRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReportingServiceTest {
    @Mock private GoogleAdsService googleAdsService;
    @Mock private GoogleOAuthService googleOAuthService;
    @Mock private GoogleAdsAccountRepository googleAccounts;
    @Mock private MetaIntegrationService metaService;
    @Mock private MetaSelectedAccountRepository metaAccounts;
    @Mock private MarketingOAuthIntegrationRepository integrations;
    @Mock private CampaignDailyMetricRepository metricRepository;
    @Mock private ReportingSyncStateRepository syncRepository;
    @Mock private LeadRepository leadRepository;

    private ReportingService reportingService;
    private ReportingMetricsProperties metricsProperties;
    private final ObjectMapper mapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        GoogleAdsProperties googleProps = new GoogleAdsProperties();
        googleProps.setApiVersion("v26");
        MetaProperties metaProps = new MetaProperties();
        metaProps.setGraphApiVersion("v21.0");
        metricsProperties = new ReportingMetricsProperties();

        reportingService = new ReportingService(
                googleAdsService, googleOAuthService, googleAccounts, googleProps,
                metaService, metaAccounts, metaProps, integrations,
                metricRepository, syncRepository, metricsProperties, leadRepository
        );
    }

    @Test
    void syncGoogleNormalizesMicrosAndPreservesNulls() {
        UUID orgId = UUID.randomUUID();
        LocalDate date = LocalDate.now().minusDays(1);

        MarketingOAuthIntegration integration = mock(MarketingOAuthIntegration.class);
        when(integration.getStatus()).thenReturn(OAuthIntegrationStatus.CONNECTED);
        when(integrations.findByOrganizationIdAndProvider(orgId, MarketingProvider.GOOGLE))
                .thenReturn(Optional.of(integration));

        GoogleAdsAccount account = mock(GoogleAdsAccount.class);
        when(account.getCustomerId()).thenReturn("1234567890");
        when(account.getCurrencyCode()).thenReturn("INR");
        when(googleAccounts.findByOrganizationIdAndSelectedTrue(orgId)).thenReturn(Optional.of(account));
        when(syncRepository.findByOrganizationIdAndProviderAndAccountId(orgId, "GOOGLE", "1234567890"))
                .thenReturn(Optional.empty());
        when(syncRepository.save(any(ReportingSyncState.class))).thenAnswer(inv -> inv.getArgument(0));

        when(googleAdsService.getExtendedCampaignMetrics(eq(orgId), eq("1234567890"), eq(date), eq(date), any()))
                .thenReturn(List.of(new GoogleAdsService.ExtendedCampaignMetric(
                        "cmp-1", "Cardiology - Chennai", date, "ENABLED",
                        10000L, 500L, 5_000_000_000L,
                        50.0, 100_000_000.0, 40000.0, 8.0,
                        null, 600L, 0.06, 500_000_000.0, 0.05, 10_000_000.0,
                        12L, 0.024, "raw-google"
                )));

        var results = reportingService.sync(orgId, MarketingProvider.GOOGLE, date, date);

        assertThat(results).hasSize(1);
        assertThat(results.getFirst().recordsSynced()).isEqualTo(1);

        ArgumentCaptor<CampaignDailyMetric> captor = ArgumentCaptor.forClass(CampaignDailyMetric.class);
        verify(metricRepository).save(captor.capture());
        CampaignDailyMetric saved = captor.getValue();

        assertThat(saved.getSpend()).isEqualByComparingTo("5000.000000");
        assertThat(saved.getCpc()).isEqualByComparingTo("10.000000");
        assertThat(saved.getCostPerConversion()).isEqualByComparingTo("100.000000");
        assertThat(saved.getConversionsValue()).isEqualByComparingTo("40000.0");
        assertThat(saved.getConversionsValuePerCost()).isEqualByComparingTo("8.0");
        assertThat(saved.getViewThroughConversions()).isNull();
        assertThat(saved.getInvalidClicks()).isEqualTo(12L);
        assertThat(saved.getRawPayload()).isEqualTo("raw-google");
    }

    @Test
    void syncMetaExtractsConfiguredLeadActionsOnly() throws Exception {
        UUID orgId = UUID.randomUUID();
        LocalDate date = LocalDate.now().minusDays(1);

        MarketingOAuthIntegration integration = mock(MarketingOAuthIntegration.class);
        when(integration.getStatus()).thenReturn(OAuthIntegrationStatus.CONNECTED);
        when(integrations.findByOrganizationIdAndProvider(orgId, MarketingProvider.META))
                .thenReturn(Optional.of(integration));

        MetaSelectedAccount account = mock(MetaSelectedAccount.class);
        when(account.getAdAccountId()).thenReturn("act_999");
        when(account.getCurrencyCode()).thenReturn("INR");
        when(metaAccounts.findByOrganizationId(orgId)).thenReturn(Optional.of(account));
        when(syncRepository.findByOrganizationIdAndProviderAndAccountId(orgId, "META", "act_999"))
                .thenReturn(Optional.empty());
        when(syncRepository.save(any(ReportingSyncState.class))).thenAnswer(inv -> inv.getArgument(0));

        String json = """
                {
                  "data": [
                    {
                      "campaign_id": "meta-cmp-1",
                      "campaign_name": "Cardiology - IG Leads",
                      "date_start": "%s",
                      "impressions": "10000",
                      "reach": "7000",
                      "clicks": "600",
                      "inline_link_clicks": "400",
                      "inline_link_click_ctr": "4.0",
                      "outbound_clicks": [{"action_type": "outbound_click", "value": "320"}],
                      "cost_per_outbound_click": [{"action_type": "outbound_click", "value": "18.75"}],
                      "spend": "6000",
                      "ctr": "6.0",
                      "cpc": "10.0",
                      "cpm": "600.0",
                      "frequency": "1.43",
                      "actions": [
                        {"action_type": "link_click", "value": "400"},
                        {"action_type": "landing_page_view", "value": "280"},
                        {"action_type": "lead", "value": "35"}
                      ],
                      "cost_per_action_type": [
                        {"action_type": "landing_page_view", "value": "21.43"},
                        {"action_type": "lead", "value": "171.43"}
                      ]
                    }
                  ],
                  "paging": {}
                }
                """.formatted(date);

        when(metaService.campaignInsights(eq(orgId), eq(date), eq(date), isNull(), any()))
                .thenReturn(mapper.readTree(json));

        var results = reportingService.sync(orgId, MarketingProvider.META, date, date);
        assertThat(results).hasSize(1);
        assertThat(results.getFirst().recordsSynced()).isEqualTo(1);

        ArgumentCaptor<CampaignDailyMetric> captor = ArgumentCaptor.forClass(CampaignDailyMetric.class);
        verify(metricRepository).save(captor.capture());
        CampaignDailyMetric saved = captor.getValue();

        assertThat(saved.getLeadActions()).isEqualTo(35L);
        assertThat(saved.getCostPerLeadAction()).isEqualByComparingTo("171.43");
        assertThat(saved.getOutboundClicks()).isEqualTo(320L);
        assertThat(saved.getCostPerOutboundClick()).isEqualByComparingTo("18.75");
        assertThat(saved.getLandingPageViews()).isEqualTo(280L);
        assertThat(saved.getCostPerLandingPageView()).isEqualByComparingTo("21.43");
    }

    @Test
    void separateRetrievalAndCrmOverviewKeepPlatformAndCrmOutcomesDistinct() {
        UUID orgId = UUID.randomUUID();
        LocalDate date = LocalDate.now().minusDays(1);

        CampaignDailyMetric metaMetric = new CampaignDailyMetric(
                orgId, "META", "act_999", "meta-cmp-1", "Cardiology - IG", null,
                date, "INR", 10000L, 7000L, 600L, 400L,
                new BigDecimal("6000"), null, new BigDecimal("6.0"),
                new BigDecimal("10.0"), new BigDecimal("600.0"), new BigDecimal("1.43"));
        metaMetric.applyExtendedDetails(
                "CAMPAIGN", "NONE", new BigDecimal("171.43"),
                null, null, null, null, null, null, null,
                new BigDecimal("4.0"), 320L, new BigDecimal("18.75"),
                280L, new BigDecimal("21.43"), 35L, new BigDecimal("171.43"),
                "apiVersion=v21.0", "{}");

        when(metricRepository.findAllByOrganizationIdAndProviderAndMetricDateBetweenOrderByMetricDateDesc(
                orgId, "META", date, date)).thenReturn(List.of(metaMetric));

        var metaOnly = reportingService.metaMetrics(orgId, date, date);
        assertThat(metaOnly).hasSize(1);
        assertThat(metaOnly.getFirst().leadActions()).isEqualTo(35L);

        Lead l1 = Lead.builder().organizationId(orgId).marketingPlatform("META").campaignId("meta-cmp-1")
                .leadStatus(LeadStatus.QUALIFIED).firstName("A").mobileNumber("1").build();
        Lead l2 = Lead.builder().organizationId(orgId).marketingPlatform("META").campaignId("meta-cmp-1")
                .leadStatus(LeadStatus.CONVERTED).conversionValue(new BigDecimal("15000.00"))
                .firstName("B").mobileNumber("2").build();
        Lead l3 = Lead.builder().organizationId(orgId).marketingPlatform("META").campaignId("meta-cmp-1")
                .leadStatus(LeadStatus.NEW).firstName("C").mobileNumber("3").build();

        when(leadRepository.findAllByOrganizationIdAndCreatedAtBetween(eq(orgId), any(), any()))
                .thenReturn(List.of(l1, l2, l3));

        var overview = reportingService.crmOverview(orgId, date, date, MarketingProvider.META);
        assertThat(overview).hasSize(1);
        var row = overview.getFirst();
        assertThat(row.metaLeadActions()).isEqualTo(35L);
        assertThat(row.crmLeadsCaptured()).isEqualTo(3L);
        assertThat(row.qualifiedLeads()).isEqualTo(2L);
        assertThat(row.convertedPatients()).isEqualTo(1L);
        assertThat(row.crmCostPerLead()).isEqualByComparingTo("2000.00");
        assertThat(row.crmRevenueRecorded()).isEqualByComparingTo("15000.00");
    }
}
