package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.entity.Organization;
import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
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
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
public class GoogleOAuthService {

    private static final long REFRESH_SKEW_SECONDS = 60L;

    private final GoogleAdsProperties properties;
    private final OAuthStateService stateService;
    private final TokenService tokenService;
    private final MarketingOAuthIntegrationRepository integrationRepository;
    private final OrganizationRepository organizationRepository;
    private final RestClient restClient;

    @Autowired
    public GoogleOAuthService(GoogleAdsProperties properties,
                              OAuthStateService stateService,
                              TokenService tokenService,
                              MarketingOAuthIntegrationRepository integrationRepository,
                              OrganizationRepository organizationRepository) {
        this(properties, stateService, tokenService, integrationRepository, organizationRepository, RestClient.builder());
    }

    GoogleOAuthService(GoogleAdsProperties properties,
                       OAuthStateService stateService,
                       TokenService tokenService,
                       MarketingOAuthIntegrationRepository integrationRepository,
                       OrganizationRepository organizationRepository,
                       RestClient.Builder restClientBuilder) {
        this.properties = properties;
        this.stateService = stateService;
        this.tokenService = tokenService;
        this.integrationRepository = integrationRepository;
        this.organizationRepository = organizationRepository;
        this.restClient = restClientBuilder.build();
    }

    @Transactional
    public OAuthAuthorizeResponse initiateAuthorization(UUID organizationId, String redirectAfter) {
        validateOAuthConfiguration();
        ensureOrganizationExists(organizationId);

        OAuthStateToken stateToken = stateService.createState(organizationId, MarketingProvider.GOOGLE, redirectAfter);

        String authorizationUrl = UriComponentsBuilder.fromUriString(properties.getAuthorizationEndpoint())
                .queryParam("client_id", properties.getClientId())
                .queryParam("redirect_uri", properties.getRedirectUri())
                .queryParam("response_type", "code")
                .queryParam("scope", properties.getOauthScope())
                .queryParam("access_type", "offline")
                .queryParam("prompt", "consent")
                .queryParam("include_granted_scopes", "true")
                .queryParam("state", stateToken.getStateToken())
                .build()
                .encode()
                .toUriString();

        return new OAuthAuthorizeResponse(
                MarketingProvider.GOOGLE.name(),
                authorizationUrl,
                stateToken.getStateToken(),
                stateToken.getExpiresAt()
        );
    }

    @Transactional
    public OAuthCallbackResponse handleCallback(String code, String state, String oauthError) {
        if (StringUtils.hasText(oauthError)) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_REQUEST,
                    "GOOGLE_OAUTH_DENIED",
                    "Google OAuth authorization failed: " + oauthError
            );
        }
        if (!StringUtils.hasText(code) || !StringUtils.hasText(state)) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_OAUTH_CALLBACK",
                    "Both 'code' and 'state' parameters are required."
            );
        }
        validateOAuthConfiguration();

        OAuthStateToken stateToken = stateService.validateAndConsume(state, MarketingProvider.GOOGLE);
        UUID organizationId = stateToken.getOrganizationId();

        GoogleTokenResponse tokenResponse = exchangeAuthorizationCode(code);
        Instant now = Instant.now();

        MarketingOAuthIntegration integration = integrationRepository
                .findByOrganizationIdAndProvider(organizationId, MarketingProvider.GOOGLE)
                .orElseGet(() -> MarketingOAuthIntegration.builder()
                        .organizationId(organizationId)
                        .provider(MarketingProvider.GOOGLE)
                        .build());

        integration.setStatus(OAuthIntegrationStatus.CONNECTED);
        integration.setEncryptedAccessToken(tokenService.encrypt(tokenResponse.accessToken()));
        if (StringUtils.hasText(tokenResponse.refreshToken())) {
            integration.setEncryptedRefreshToken(tokenService.encrypt(tokenResponse.refreshToken()));
        } else if (!StringUtils.hasText(integration.getEncryptedRefreshToken())) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_REQUEST,
                    "MISSING_REFRESH_TOKEN",
                    "Google did not return a refresh token. Please revoke prior app access or re-consent with prompt=consent."
            );
        }

        long expiresIn = tokenResponse.expiresIn() != null ? tokenResponse.expiresIn() : 3600L;
        integration.setTokenExpiresAt(now.plusSeconds(expiresIn));
        integration.setScopes(StringUtils.hasText(tokenResponse.scope()) ? tokenResponse.scope() : properties.getOauthScope());
        integration.setConnectedAt(now);
        integration.setDisconnectedAt(null);

        MarketingOAuthIntegration saved = integrationRepository.save(integration);

        return new OAuthCallbackResponse(
                saved.getId(),
                saved.getOrganizationId(),
                saved.getProvider().name(),
                saved.getStatus(),
                saved.getConnectedAt(),
                saved.getScopes(),
                stateToken.getRedirectAfter()
        );
    }

    @Transactional
    public String getValidRefreshToken(UUID organizationId) {
        MarketingOAuthIntegration integration = requireConnectedIntegration(organizationId);
        refreshAccessTokenIfNeeded(integration);
        return tokenService.decrypt(integration.getEncryptedRefreshToken());
    }

    @Transactional
    public String getValidAccessToken(UUID organizationId) {
        MarketingOAuthIntegration integration = requireConnectedIntegration(organizationId);
        refreshAccessTokenIfNeeded(integration);
        return tokenService.decrypt(integration.getEncryptedAccessToken());
    }

    @Transactional
    public OAuthStatusResponse refreshTokens(UUID organizationId) {
        MarketingOAuthIntegration integration = requireConnectedIntegration(organizationId);
        performRefresh(integration);
        return toStatusResponse(integration);
    }

    @Transactional
    public OAuthStatusResponse disconnect(UUID organizationId) {
        MarketingOAuthIntegration integration = integrationRepository
                .findByOrganizationIdAndProvider(organizationId, MarketingProvider.GOOGLE)
                .orElseThrow(() -> new ResourceNotFoundException("Google Ads OAuth integration not found for organization."));

        String tokenToRevoke = StringUtils.hasText(integration.getEncryptedRefreshToken())
                ? tokenService.decrypt(integration.getEncryptedRefreshToken())
                : tokenService.decrypt(integration.getEncryptedAccessToken());

        if (StringUtils.hasText(tokenToRevoke)) {
            revokeTokenWithGoogle(tokenToRevoke);
        }

        integration.setStatus(OAuthIntegrationStatus.DISCONNECTED);
        integration.setEncryptedAccessToken(null);
        integration.setEncryptedRefreshToken(null);
        integration.setTokenExpiresAt(null);
        integration.setDisconnectedAt(Instant.now());
        MarketingOAuthIntegration saved = integrationRepository.save(integration);
        return toStatusResponse(saved);
    }

    @Transactional(readOnly = true)
    public OAuthStatusResponse getStatus(UUID organizationId) {
        return integrationRepository.findByOrganizationIdAndProvider(organizationId, MarketingProvider.GOOGLE)
                .map(this::toStatusResponse)
                .orElseGet(() -> new OAuthStatusResponse(
                        null,
                        organizationId,
                        MarketingProvider.GOOGLE.name(),
                        OAuthIntegrationStatus.DISCONNECTED,
                        false,
                        null,
                        null,
                        null,
                        null
                ));
    }

    @Transactional(readOnly = true)
    public MarketingOAuthIntegration requireConnectedIntegration(UUID organizationId) {
        MarketingOAuthIntegration integration = integrationRepository
                .findByOrganizationIdAndProvider(organizationId, MarketingProvider.GOOGLE)
                .orElseThrow(() -> new GoogleAdsIntegrationException(
                        HttpStatus.PRECONDITION_FAILED,
                        "GOOGLE_ADS_NOT_CONNECTED",
                        "Google Ads OAuth integration is not connected for this organization."
                ));

        if (integration.getStatus() != OAuthIntegrationStatus.CONNECTED) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.PRECONDITION_FAILED,
                    "GOOGLE_ADS_DISCONNECTED",
                    "Google Ads integration is currently " + integration.getStatus().name() + "."
            );
        }
        return integration;
    }

    private void refreshAccessTokenIfNeeded(MarketingOAuthIntegration integration) {
        Instant expiresAt = integration.getTokenExpiresAt();
        if (expiresAt == null || expiresAt.isBefore(Instant.now().plusSeconds(REFRESH_SKEW_SECONDS))) {
            performRefresh(integration);
        }
    }

    private void performRefresh(MarketingOAuthIntegration integration) {
        validateOAuthConfiguration();
        String refreshToken = tokenService.decrypt(integration.getEncryptedRefreshToken());
        if (!StringUtils.hasText(refreshToken)) {
            integration.setStatus(OAuthIntegrationStatus.EXPIRED);
            integrationRepository.save(integration);
            throw new GoogleAdsIntegrationException(
                    HttpStatus.UNAUTHORIZED,
                    "MISSING_REFRESH_TOKEN",
                    "No refresh token available. Please reconnect Google Ads."
            );
        }

        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("client_id", properties.getClientId());
        form.add("client_secret", properties.getClientSecret());
        form.add("refresh_token", refreshToken);
        form.add("grant_type", "refresh_token");

        try {
            GoogleTokenResponse response = restClient.post()
                    .uri(properties.getTokenEndpoint())
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(GoogleTokenResponse.class);

            if (response == null || !StringUtils.hasText(response.accessToken())) {
                throw new GoogleAdsIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "TOKEN_REFRESH_EMPTY",
                        "Google OAuth returned an empty access token on refresh."
                );
            }

            long expiresIn = response.expiresIn() != null ? response.expiresIn() : 3600L;
            integration.setEncryptedAccessToken(tokenService.encrypt(response.accessToken()));
            integration.setTokenExpiresAt(Instant.now().plusSeconds(expiresIn));
            if (StringUtils.hasText(response.refreshToken())) {
                integration.setEncryptedRefreshToken(tokenService.encrypt(response.refreshToken()));
            }
            integrationRepository.save(integration);
        } catch (RestClientResponseException ex) {
            log.warn("Google OAuth token refresh failed with status {}: {}", ex.getStatusCode(), ex.getResponseBodyAsString());
            if (ex.getStatusCode().value() == 400 || ex.getStatusCode().value() == 401) {
                integration.setStatus(OAuthIntegrationStatus.REVOKED);
                integrationRepository.save(integration);
                throw new GoogleAdsIntegrationException(
                        HttpStatus.UNAUTHORIZED,
                        "GOOGLE_OAUTH_REVOKED",
                        "Google OAuth refresh token is invalid or revoked. Please reconnect your Google Ads account."
                );
            }
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_GATEWAY,
                    "GOOGLE_OAUTH_REFRESH_FAILED",
                    "Failed to refresh Google OAuth access token."
            );
        }
    }

    private GoogleTokenResponse exchangeAuthorizationCode(String code) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("code", code);
        form.add("client_id", properties.getClientId());
        form.add("client_secret", properties.getClientSecret());
        form.add("redirect_uri", properties.getRedirectUri());
        form.add("grant_type", "authorization_code");

        try {
            GoogleTokenResponse response = restClient.post()
                    .uri(properties.getTokenEndpoint())
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(GoogleTokenResponse.class);

            if (response == null || !StringUtils.hasText(response.accessToken())) {
                throw new GoogleAdsIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "GOOGLE_TOKEN_EXCHANGE_FAILED",
                        "Google OAuth token exchange returned an empty response."
                );
            }
            return response;
        } catch (RestClientResponseException ex) {
            log.warn("Google OAuth code exchange failed with status {}: {}", ex.getStatusCode(), ex.getResponseBodyAsString());
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_REQUEST,
                    "GOOGLE_TOKEN_EXCHANGE_FAILED",
                    "Failed to exchange Google OAuth authorization code."
            );
        }
    }

    private void revokeTokenWithGoogle(String token) {
        try {
            MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
            form.add("token", token);
            restClient.post()
                    .uri(properties.getRevokeEndpoint())
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            log.warn("Google OAuth token revocation returned status {}: {}", ex.getStatusCode(), ex.getResponseBodyAsString());
        }
    }

    private void validateOAuthConfiguration() {
        if (!StringUtils.hasText(properties.getClientId())
                || !StringUtils.hasText(properties.getClientSecret())
                || !StringUtils.hasText(properties.getRedirectUri())) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "GOOGLE_OAUTH_NOT_CONFIGURED",
                    "Google OAuth client ID, client secret, or redirect URI is not configured."
            );
        }
    }

    private void ensureOrganizationExists(UUID organizationId) {
        if (!organizationRepository.existsById(organizationId)) {
            organizationRepository.save(Organization.builder()
                    .id(organizationId)
                    .name("Organization " + organizationId)
                    .build());
        }
    }

    private OAuthStatusResponse toStatusResponse(MarketingOAuthIntegration integration) {
        return new OAuthStatusResponse(
                integration.getId(),
                integration.getOrganizationId(),
                integration.getProvider().name(),
                integration.getStatus(),
                integration.getStatus() == OAuthIntegrationStatus.CONNECTED,
                integration.getTokenExpiresAt(),
                integration.getScopes(),
                integration.getConnectedAt(),
                integration.getDisconnectedAt()
        );
    }

    record GoogleTokenResponse(
            @JsonProperty("access_token") String accessToken,
            @JsonProperty("refresh_token") String refreshToken,
            @JsonProperty("expires_in") Long expiresIn,
            @JsonProperty("scope") String scope,
            @JsonProperty("token_type") String tokenType
    ) {
    }
}
