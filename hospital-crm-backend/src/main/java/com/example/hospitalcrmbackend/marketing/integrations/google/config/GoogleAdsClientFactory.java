package com.example.hospitalcrmbackend.marketing.integrations.google.config;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleOAuthService;
import com.google.ads.googleads.lib.GoogleAdsClient;
import com.google.auth.oauth2.UserCredentials;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.UUID;

/**
 * Factory for creating organization-scoped {@link GoogleAdsClient} instances
 * backed by decrypted OAuth2 credentials and environment-configured developer token.
 */
@Component
@RequiredArgsConstructor
public class GoogleAdsClientFactory {

    private final GoogleAdsProperties properties;
    private final GoogleOAuthService googleOAuthService;

    public GoogleAdsClient createClient(UUID organizationId) {
        if (!StringUtils.hasText(properties.getDeveloperToken())) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "GOOGLE_ADS_DEVELOPER_TOKEN_MISSING",
                    "GOOGLE_ADS_DEVELOPER_TOKEN is not configured."
            );
        }
        if (!StringUtils.hasText(properties.getClientId()) || !StringUtils.hasText(properties.getClientSecret())) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "GOOGLE_ADS_OAUTH_CREDENTIALS_MISSING",
                    "Google OAuth client ID or client secret is not configured."
            );
        }

        String refreshToken = googleOAuthService.getValidRefreshToken(organizationId);

        UserCredentials credentials = UserCredentials.newBuilder()
                .setClientId(properties.getClientId())
                .setClientSecret(properties.getClientSecret())
                .setRefreshToken(refreshToken)
                .build();

        GoogleAdsClient.Builder builder = GoogleAdsClient.newBuilder()
                .setCredentials(credentials)
                .setDeveloperToken(properties.getDeveloperToken());

        if (StringUtils.hasText(properties.getLoginCustomerId())) {
            String normalizedLoginCustomerId = properties.getLoginCustomerId().replace("-", "").trim();
            builder.setLoginCustomerId(Long.parseLong(normalizedLoginCustomerId));
        }

        return builder.build();
    }
}
