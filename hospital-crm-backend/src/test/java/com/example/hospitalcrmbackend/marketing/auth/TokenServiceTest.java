package com.example.hospitalcrmbackend.marketing.auth;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.marketing.integrations.google.config.GoogleAdsProperties;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TokenServiceTest {

    @Test
    void encryptAndDecryptRoundTripUsesRandomIv() {
        GoogleAdsProperties props = new GoogleAdsProperties();
        props.setTokenEncryptionKey("MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=");
        TokenService tokenService = new TokenService(props);

        String encrypted1 = tokenService.encrypt("1//0g-refresh-token-value");
        String encrypted2 = tokenService.encrypt("1//0g-refresh-token-value");

        assertThat(encrypted1).isNotEqualTo("1//0g-refresh-token-value");
        assertThat(encrypted1).isNotEqualTo(encrypted2);
        assertThat(tokenService.decrypt(encrypted1)).isEqualTo("1//0g-refresh-token-value");
        assertThat(tokenService.decrypt(encrypted2)).isEqualTo("1//0g-refresh-token-value");
    }

    @Test
    void missingEncryptionKeyThrowsIntegrationException() {
        GoogleAdsProperties props = new GoogleAdsProperties();
        TokenService tokenService = new TokenService(props);

        assertThatThrownBy(() -> tokenService.encrypt("secret"))
                .isInstanceOf(GoogleAdsIntegrationException.class)
                .hasMessageContaining("GOOGLE_ADS_TOKEN_ENCRYPTION_KEY");
    }
}
