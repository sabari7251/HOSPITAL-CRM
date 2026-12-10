package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.leads.entity.Lead;
import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import com.example.hospitalcrmbackend.leads.repository.LeadRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

import java.sql.Timestamp;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@ExtendWith(MockitoExtension.class)
class MetaLeadCaptureAndWebhookTest {

    @Mock
    private JdbcTemplate jdbc;
    @Mock
    private MetaIntegrationService integrationService;
    @Mock
    private LeadRepository leadRepository;

    private ObjectMapper mapper;
    private MetaProperties properties;
    private RestClient.Builder restClientBuilder;
    private MockRestServiceServer server;
    private MetaLeadCaptureService captureService;
    private MetaLeadWebhookProcessor processor;

    @BeforeEach
    void setUp() {
        mapper = new ObjectMapper();
        properties = new MetaProperties();
        properties.setGraphBaseUrl("https://graph.facebook.com");
        properties.setGraphApiVersion("v21.0");
        restClientBuilder = RestClient.builder();
        server = MockRestServiceServer.bindTo(restClientBuilder).build();
        captureService = new MetaLeadCaptureService(leadRepository);
        processor = new MetaLeadWebhookProcessor(jdbc, mapper, integrationService, captureService, properties, restClientBuilder);
    }

    @Test
    void processesMetaWebhookEventAndCreatesCrmLead() {
        UUID eventId = UUID.randomUUID();
        UUID orgId = UUID.randomUUID();
        String webhookPayload = """
                {
                  "field": "leadgen",
                  "value": {
                    "leadgen_id": "lead-meta-101",
                    "form_id": "form-202",
                    "page_id": "page-303",
                    "ad_id": "ad-404",
                    "adgroup_id": "adset-505"
                  }
                }
                """;

        when(jdbc.update(anyString(), eq(eventId))).thenReturn(1);
        when(integrationService.pageAccessToken(orgId, "page-303")).thenReturn("page-token-123");
        when(leadRepository.existsByOrganizationIdAndMarketingPlatformAndPlatformLeadId(orgId, "META_ADS", "lead-meta-101"))
                .thenReturn(false);
        when(leadRepository.save(any(Lead.class))).thenAnswer(inv -> inv.getArgument(0));

        server.expect(requestTo(org.hamcrest.Matchers.startsWith("https://graph.facebook.com/v21.0/lead-meta-101")))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("""
                        {
                          "id": "lead-meta-101",
                          "ad_id": "ad-404",
                          "adset_id": "adset-505",
                          "campaign_id": "camp-606",
                          "campaign_name": "Ortho Lead Campaign",
                          "form_id": "form-202",
                          "field_data": [
                            { "name": "full_name", "values": ["Aarav Sharma"] },
                            { "name": "phone_number", "values": ["+919876543210"] },
                            { "name": "email", "values": ["aarav@example.com"] },
                            { "name": "preferred_department", "values": ["Orthopedics"] }
                          ]
                        }
                        """, MediaType.APPLICATION_JSON));

        processor.process(new MetaLeadWebhookProcessor.Event(eventId, orgId, "lead-meta-101", "page-303", webhookPayload));

        ArgumentCaptor<Lead> leadCaptor = ArgumentCaptor.forClass(Lead.class);
        verify(leadRepository).save(leadCaptor.capture());
        Lead saved = leadCaptor.getValue();
        assertThat(saved.getOrganizationId()).isEqualTo(orgId);
        assertThat(saved.getFirstName()).isEqualTo("Aarav");
        assertThat(saved.getLastName()).isEqualTo("Sharma");
        assertThat(saved.getMobileNumber()).isEqualTo("+919876543210");
        assertThat(saved.getEmail()).isEqualTo("aarav@example.com");
        assertThat(saved.getLeadSource()).isEqualTo("META_ADS_LEAD_FORM");
        assertThat(saved.getMarketingPlatform()).isEqualTo("META_ADS");
        assertThat(saved.getPlatformLeadId()).isEqualTo("lead-meta-101");
        assertThat(saved.getCampaign()).isEqualTo("Ortho Lead Campaign");
        assertThat(saved.getCampaignId()).isEqualTo("camp-606");
        assertThat(saved.getAdGroupId()).isEqualTo("adset-505");
        assertThat(saved.getAdId()).isEqualTo("ad-404");
        assertThat(saved.getEnquirySummary()).isEqualTo("PREFERRED_DEPARTMENT: Orthopedics");
        assertThat(saved.getLeadStatus()).isEqualTo(LeadStatus.NEW);

        verify(jdbc).update(
                eq("UPDATE meta_webhook_events SET processing_status = 'PROCESSED', error_message = NULL, processed_at = ? WHERE id = ?"),
                any(Timestamp.class), eq(eventId));
        server.verify();
    }

    @Test
    void skipsDuplicateMetaLeadWithoutSavingAgain() {
        UUID eventId = UUID.randomUUID();
        UUID orgId = UUID.randomUUID();

        when(jdbc.update(anyString(), eq(eventId))).thenReturn(1);
        when(integrationService.access(orgId)).thenReturn("user-token-123");
        when(leadRepository.existsByOrganizationIdAndMarketingPlatformAndPlatformLeadId(orgId, "META_ADS", "lead-dup-1"))
                .thenReturn(true);

        server.expect(requestTo(org.hamcrest.Matchers.startsWith("https://graph.facebook.com/v21.0/lead-dup-1")))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("{\"id\":\"lead-dup-1\",\"field_data\":[]}", MediaType.APPLICATION_JSON));

        processor.process(new MetaLeadWebhookProcessor.Event(eventId, orgId, "lead-dup-1", null, "{}"));

        verify(leadRepository, never()).save(any());
        verify(jdbc).update(
                eq("UPDATE meta_webhook_events SET processing_status = 'PROCESSED', error_message = NULL, processed_at = ? WHERE id = ?"),
                any(Timestamp.class), eq(eventId));
        server.verify();
    }
}
