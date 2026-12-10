package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.common.repository.OrganizationRepository;
import com.example.hospitalcrmbackend.marketing.auth.OAuthStateService;
import com.example.hospitalcrmbackend.marketing.auth.TokenService;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthAuthorizeResponse;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthCallbackResponse;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthStatusResponse;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingOAuthIntegration;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus;
import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthStateToken;
import com.example.hospitalcrmbackend.marketing.auth.repository.MarketingOAuthIntegrationRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.config.GoogleAdsProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@ExtendWith(MockitoExtension.class)
class GoogleOAuthServiceTest {

    @Mock
    private OAuthStateService stateService;
    @Mock
    private MarketingOAuthIntegrationRepository integrationRepository;
    @Mock
    private OrganizationRepository organizationRepository;

    private GoogleAdsProperties properties;
    private TokenService tokenService;
    private MockRestServiceServer mockServer;
    private GoogleOAuthService oAuthService;

    @BeforeEach
    void setUp() {
        properties = new GoogleAdsProperties();
        properties.setClientId("client-id-123");
        properties.setClientSecret("client-secret-xyz");
        properties.setRedirectUri("http://localhost:8080/api/v1/marketing/oauth/google/callback");
        properties.setTokenEncryptionKey("MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=");

        tokenService = new TokenService(properties);
        RestClient.Builder builder = RestClient.builder();
        mockServer = MockRestServiceServer.bindTo(builder).build();

        oAuthService = new GoogleOAuthService(
                properties, stateService, tokenService, integrationRepository, organizationRepository, builder);
    }

    @Test
    void initiateAuthorizationGeneratesGoogleOAuthUrl() {
        UUID orgId = UUID.randomUUID();
        when(organizationRepository.existsById(orgId)).thenReturn(true);
        when(stateService.createState(orgId, MarketingProvider.GOOGLE, "/dashboard"))
                .thenReturn(OAuthStateToken.builder()
                        .id(UUID.randomUUID())
                        .organizationId(orgId)
                        .provider(MarketingProvider.GOOGLE)
                        .stateToken("state-abc")
                        .redirectAfter("/dashboard")
                        .expiresAt(Instant.now().plusSeconds(900))
                        .build());

        OAuthAuthorizeResponse response = oAuthService.initiateAuthorization(orgId, "/dashboard");

        assertThat(response.provider()).isEqualTo("GOOGLE");
        assertThat(response.state()).isEqualTo("state-abc");
        assertThat(response.authorizationUrl())
                .contains("client_id=client-id-123")
                .contains("access_type=offline")
                .contains("prompt=consent")
                .contains("state=state-abc");
    }

    @Test
    void handleCallbackExchangesCodeAndEncryptsTokens() {
        UUID orgId = UUID.randomUUID();
        when(stateService.validateAndConsume("state-abc", MarketingProvider.GOOGLE))
                .thenReturn(OAuthStateToken.builder()
                        .organizationId(orgId)
                        .provider(MarketingProvider.GOOGLE)
                        .stateToken("state-abc")
                        .redirectAfter("/settings")
                        .build());
        when(integrationRepository.findByOrganizationIdAndProvider(orgId, MarketingProvider.GOOGLE))
                .thenReturn(Optional.empty());
        when(integrationRepository.save(any(MarketingOAuthIntegration.class)))
                .thenAnswer(inv -> {
                    MarketingOAuthIntegration saved = inv.getArgument(0);
                    saved.setId(UUID.randomUUID());
                    return saved;
                });

        mockServer.expect(requestTo(properties.getTokenEndpoint()))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("""
                        {"access_token":"ya29.access","refresh_token":"1//refresh","expires_in":3600,"scope":"https://www.googleapis.com/auth/adwords"}
                        """, MediaType.APPLICATION_JSON));

        OAuthCallbackResponse callback = oAuthService.handleCallback("auth-code-1", "state-abc", null);

        assertThat(callback.status()).isEqualTo(OAuthIntegrationStatus.CONNECTED);
        assertThat(callback.organizationId()).isEqualTo(orgId);
        assertThat(callback.redirectAfter()).isEqualTo("/settings");
        mockServer.verify();
    }

    @Test
    void getValidRefreshTokenAutomaticallyRefreshesExpiredAccessToken() {
        UUID orgId = UUID.randomUUID();
        MarketingOAuthIntegration integration = MarketingOAuthIntegration.builder()
                .id(UUID.randomUUID())
                .organizationId(orgId)
                .provider(MarketingProvider.GOOGLE)
                .status(OAuthIntegrationStatus.CONNECTED)
                .encryptedAccessToken(tokenService.encrypt("old-access"))
                .encryptedRefreshToken(tokenService.encrypt("stored-refresh-token"))
                .tokenExpiresAt(Instant.now().minusSeconds(120))
                .build();

        when(integrationRepository.findByOrganizationIdAndProvider(orgId, MarketingProvider.GOOGLE))
                .thenReturn(Optional.of(integration));
        when(integrationRepository.save(any(MarketingOAuthIntegration.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        mockServer.expect(requestTo(properties.getTokenEndpoint()))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("""
                        {"access_token":"new-access-token","expires_in":3600}
                        """, MediaType.APPLICATION_JSON));

        String refreshToken = oAuthService.getValidRefreshToken(orgId);

        assertThat(refreshToken).isEqualTo("stored-refresh-token");
        assertThat(tokenService.decrypt(integration.getEncryptedAccessToken())).isEqualTo("new-access-token");
        mockServer.verify();
    }

    @Test
    void revokedRefreshTokenMarksIntegrationRevokedAndThrowsUnauthorized() {
        UUID orgId = UUID.randomUUID();
        MarketingOAuthIntegration integration = MarketingOAuthIntegration.builder()
                .id(UUID.randomUUID())
                .organizationId(orgId)
                .provider(MarketingProvider.GOOGLE)
                .status(OAuthIntegrationStatus.CONNECTED)
                .encryptedAccessToken(tokenService.encrypt("old-access"))
                .encryptedRefreshToken(tokenService.encrypt("revoked-refresh"))
                .tokenExpiresAt(Instant.now().minusSeconds(120))
                .build();

        when(integrationRepository.findByOrganizationIdAndProvider(orgId, MarketingProvider.GOOGLE))
                .thenReturn(Optional.of(integration));
        when(integrationRepository.save(any(MarketingOAuthIntegration.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        mockServer.expect(requestTo(properties.getTokenEndpoint()))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.BAD_REQUEST)
                        .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .body("{\"error\":\"invalid_grant\"}"));

        assertThatThrownBy(() -> oAuthService.getValidAccessToken(orgId))
                .isInstanceOf(GoogleAdsIntegrationException.class)
                .satisfies(ex -> {
                    GoogleAdsIntegrationException gex = (GoogleAdsIntegrationException) ex;
                    assertThat(gex.getStatus()).isEqualTo(HttpStatus.UNAUTHORIZED);
                    assertThat(gex.getErrorCode()).isEqualTo("GOOGLE_OAUTH_REVOKED");
                });
        assertThat(integration.getStatus()).isEqualTo(OAuthIntegrationStatus.REVOKED);
    }

    @Test
    void disconnectRevokesTokenAndClearsStoredCredentials() {
        UUID orgId = UUID.randomUUID();
        MarketingOAuthIntegration integration = MarketingOAuthIntegration.builder()
                .id(UUID.randomUUID())
                .organizationId(orgId)
                .provider(MarketingProvider.GOOGLE)
                .status(OAuthIntegrationStatus.CONNECTED)
                .encryptedAccessToken(tokenService.encrypt("access-1"))
                .encryptedRefreshToken(tokenService.encrypt("refresh-1"))
                .build();

        when(integrationRepository.findByOrganizationIdAndProvider(orgId, MarketingProvider.GOOGLE))
                .thenReturn(Optional.of(integration));
        when(integrationRepository.save(any(MarketingOAuthIntegration.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        mockServer.expect(requestTo(properties.getRevokeEndpoint()))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess());

        OAuthStatusResponse status = oAuthService.disconnect(orgId);

        assertThat(status.connected()).isFalse();
        assertThat(status.status()).isEqualTo(OAuthIntegrationStatus.DISCONNECTED);
        assertThat(integration.getEncryptedAccessToken()).isNull();
        assertThat(integration.getEncryptedRefreshToken()).isNull();
        mockServer.verify();
    }
}
