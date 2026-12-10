package com.example.hospitalcrmbackend.marketing;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsAccountService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class MarketingSecurityAndControllerTest {

    @Autowired
    private WebApplicationContext webApplicationContext;

    private MockMvc mockMvc;

    @MockitoBean
    private GoogleAdsAccountService accountService;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();
    }

    @Test
    void protectedEndpointRejectsMissingOrganizationAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/marketing/google/accounts/accessible"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void oauthCallbackIsPermittedWithoutHeadersAndValidatesParameters() throws Exception {
        mockMvc.perform(get("/api/v1/marketing/oauth/google/callback"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("INVALID_OAUTH_CALLBACK"));
    }

    @Test
    void budgetCreationValidatesAmountAndRequiredFields() throws Exception {
        UUID orgId = UUID.randomUUID();
        mockMvc.perform(post("/api/v1/marketing/google/budgets")
                        .header("X-Organization-Id", orgId.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"","dailyAmount":0}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.dailyAmount").exists());
    }

    @Test
    void googleAdsRateLimitAndPermissionErrorsMapToProperHttpStatuses() throws Exception {
        UUID orgId = UUID.randomUUID();

        when(accountService.listAccessibleAccounts(orgId))
                .thenThrow(new GoogleAdsIntegrationException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "GOOGLE_ADS_RATE_LIMIT",
                        "Google Ads API rate limit or quota exceeded. Please retry later."));

        mockMvc.perform(get("/api/v1/marketing/google/accounts/accessible")
                        .header("X-Organization-Id", orgId.toString()))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.errorCode").value("GOOGLE_ADS_RATE_LIMIT"));

        when(accountService.getCustomerDetails(orgId, "1234567890"))
                .thenThrow(new GoogleAdsIntegrationException(
                        HttpStatus.FORBIDDEN,
                        "GOOGLE_ADS_PERMISSION_DENIED",
                        "Insufficient permissions for Google Ads customer."));

        mockMvc.perform(get("/api/v1/marketing/google/accounts/1234567890")
                        .header("X-Organization-Id", orgId.toString()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("GOOGLE_ADS_PERMISSION_DENIED"));
    }
}
