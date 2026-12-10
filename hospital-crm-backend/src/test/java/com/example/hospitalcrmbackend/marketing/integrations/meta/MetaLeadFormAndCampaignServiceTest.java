package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaCampaignRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaLeadFormRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaCampaignWizardResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaLeadFormResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAd;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAdSet;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaCampaign;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaLeadForm;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaSelectedAccount;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaAdRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaAdSetRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaCampaignRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaLeadFormRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaSelectedAccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.ResultSetExtractor;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@ExtendWith(MockitoExtension.class)
class MetaLeadFormAndCampaignServiceTest {

    @Mock
    private MetaIntegrationService integrationService;
    @Mock
    private MetaSelectedAccountRepository selectedAccountRepository;
    @Mock
    private MetaCampaignRepository campaignRepository;
    @Mock
    private MetaAdSetRepository adSetRepository;
    @Mock
    private MetaAdRepository adRepository;
    @Mock
    private MetaLeadFormRepository leadFormRepository;
    @Mock
    private MetaLeadCaptureService leadCaptureService;
    @Mock
    private JdbcTemplate jdbc;

    private MetaProperties properties;
    private ObjectMapper objectMapper;
    private RestClient.Builder restClientBuilder;
    private MockRestServiceServer server;

    private MetaLeadFormService leadFormService;
    private MetaCampaignService campaignService;

    private UUID orgId;
    private MetaSelectedAccount selectedAccount;

    @BeforeEach
    void setUp() {
        orgId = UUID.randomUUID();
        properties = new MetaProperties();
        properties.setGraphBaseUrl("https://graph.facebook.com");
        properties.setGraphApiVersion("v21.0");
        objectMapper = new ObjectMapper();
        restClientBuilder = RestClient.builder();
        server = MockRestServiceServer.bindTo(restClientBuilder).build();

        selectedAccount = new MetaSelectedAccount(orgId, UUID.randomUUID(), "123456789", "page-999", "ig-888", "INR");

        leadFormService = new MetaLeadFormService(
                integrationService, selectedAccountRepository, campaignRepository,
                leadFormRepository, leadCaptureService, properties, objectMapper, restClientBuilder, jdbc
        );
        campaignService = new MetaCampaignService(
                integrationService, selectedAccountRepository, campaignRepository,
                adSetRepository, adRepository, properties, objectMapper, restClientBuilder
        );
    }

    @Test
    void createsMetaLeadFormAndSubscribesPageWebhook() {
        when(selectedAccountRepository.findByOrganizationId(orgId)).thenReturn(Optional.of(selectedAccount));
        when(integrationService.pageAccessToken(orgId, "page-999")).thenReturn("page-token-abc");
        when(integrationService.subscribePageToLeadgen(orgId, "page-999")).thenReturn(true);
        when(leadFormRepository.save(any(MetaLeadForm.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jdbc.query(anyString(), any(ResultSetExtractor.class), any(), any())).thenReturn(null);

        server.expect(requestTo("https://graph.facebook.com/v21.0/page-999/leadgen_forms"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("privacy_policy")))
                .andRespond(withSuccess("{\"id\":\"meta-form-777\"}", MediaType.APPLICATION_JSON));

        CreateMetaLeadFormRequest req = new CreateMetaLeadFormRequest(
                "Cardiology Appointment Form",
                null,
                List.of("FULL_NAME", "PHONE_NUMBER", "EMAIL"),
                List.of("Preferred appointment date?"),
                "https://hospital.example.com/privacy",
                "Privacy Policy",
                "https://hospital.example.com/thank-you",
                "EN_US"
        );

        MetaLeadFormResponse resp = leadFormService.create(orgId, req);

        assertThat(resp.externalFormId()).isEqualTo("meta-form-777");
        assertThat(resp.pageId()).isEqualTo("page-999");
        assertThat(resp.status()).isEqualTo("ACTIVE");
        assertThat(resp.webhookHealth()).isEqualTo("WAITING");
        server.verify();
    }

    @Test
    void rejectsMetaLeadFormWithoutPhoneNumber() {
        when(selectedAccountRepository.findByOrganizationId(orgId)).thenReturn(Optional.of(selectedAccount));

        CreateMetaLeadFormRequest req = new CreateMetaLeadFormRequest(
                "No Phone Form",
                null,
                List.of("FULL_NAME", "EMAIL"),
                List.of(),
                "https://hospital.example.com/privacy",
                null,
                null,
                null
        );

        assertThatThrownBy(() -> leadFormService.create(orgId, req))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("PHONE_NUMBER");
    }

    @Test
    void createsLeadGenerationCampaignWithLeadFormId() {
        when(selectedAccountRepository.findByOrganizationId(orgId)).thenReturn(Optional.of(selectedAccount));
        when(integrationService.access(orgId)).thenReturn("user-token-xyz");
        when(campaignRepository.save(any(MetaCampaign.class))).thenAnswer(inv -> inv.getArgument(0));
        when(adSetRepository.save(any(MetaAdSet.class))).thenAnswer(inv -> inv.getArgument(0));
        when(adRepository.save(any(MetaAd.class))).thenAnswer(inv -> inv.getArgument(0));

        server.expect(requestTo("https://graph.facebook.com/v21.0/act_123456789/campaigns"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("{\"id\":\"camp-111\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://graph.facebook.com/v21.0/act_123456789/adsets"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("destination_type=ON_AD")))
                .andRespond(withSuccess("{\"id\":\"adset-222\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://graph.facebook.com/v21.0/act_123456789/adcreatives"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("lead_gen_form_id")))
                .andRespond(withSuccess("{\"id\":\"creative-333\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://graph.facebook.com/v21.0/act_123456789/ads"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("{\"id\":\"ad-444\"}", MediaType.APPLICATION_JSON));

        CreateMetaCampaignRequest req = new CreateMetaCampaignRequest(
                "Cardiology Leads",
                "OUTCOME_LEADS",
                "Local Patients 25-60",
                new BigDecimal("500.00"),
                Map.of("geo_locations", Map.of("countries", List.of("IN"))),
                "Book Heart Checkup",
                "Book your cardiology consultation today.",
                "Free Heart Screening",
                null,
                "https://hospital.example.com/banner.jpg",
                "SIGN_UP",
                "LEAD_GENERATION",
                "meta-form-777",
                null,
                null,
                null
        );

        MetaCampaignWizardResponse resp = campaignService.create(orgId, req);

        assertThat(resp.externalCampaignId()).isEqualTo("camp-111");
        assertThat(resp.externalAdSetId()).isEqualTo("adset-222");
        assertThat(resp.externalAdId()).isEqualTo("ad-444");
        assertThat(resp.status()).isEqualTo("PAUSED");
        server.verify();
    }

    @Test
    void createsStandardLinkAdCampaignUsingLegacyConstructor() {
        when(selectedAccountRepository.findByOrganizationId(orgId)).thenReturn(Optional.of(selectedAccount));
        when(integrationService.access(orgId)).thenReturn("user-token-xyz");
        when(campaignRepository.save(any(MetaCampaign.class))).thenAnswer(inv -> inv.getArgument(0));
        when(adSetRepository.save(any(MetaAdSet.class))).thenAnswer(inv -> inv.getArgument(0));
        when(adRepository.save(any(MetaAd.class))).thenAnswer(inv -> inv.getArgument(0));

        server.expect(requestTo("https://graph.facebook.com/v21.0/act_123456789/campaigns"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("{\"id\":\"camp-555\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://graph.facebook.com/v21.0/act_123456789/adsets"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("{\"id\":\"adset-666\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://graph.facebook.com/v21.0/act_123456789/adcreatives"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("hospital.example.com")))
                .andRespond(withSuccess("{\"id\":\"creative-777\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://graph.facebook.com/v21.0/act_123456789/ads"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("{\"id\":\"ad-888\"}", MediaType.APPLICATION_JSON));

        CreateMetaCampaignRequest req = new CreateMetaCampaignRequest(
                "Website Traffic",
                "OUTCOME_TRAFFIC",
                "General Visitors",
                new BigDecimal("250.00"),
                Map.of("geo_locations", Map.of("countries", List.of("IN"))),
                "Visit Hospital Site",
                "24/7 Emergency & Specialty Care.",
                "Book Online",
                "https://hospital.example.com/appointments",
                "https://hospital.example.com/banner.jpg",
                "LEARN_MORE",
                "LINK_CLICKS"
        );

        MetaCampaignWizardResponse resp = campaignService.create(orgId, req);

        assertThat(resp.externalCampaignId()).isEqualTo("camp-555");
        assertThat(resp.externalAdId()).isEqualTo("ad-888");
        server.verify();
    }
}
