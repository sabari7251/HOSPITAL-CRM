package com.example.hospitalcrmbackend.marketing.auth;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingOAuthIntegration;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthStateToken;
import com.example.hospitalcrmbackend.marketing.auth.repository.OAuthStateTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OAuthStateService {

    private static final Duration STATE_TTL = Duration.ofMinutes(15);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final OAuthStateTokenRepository stateTokenRepository;

    @Transactional
    public OAuthStateToken createState(UUID organizationId, MarketingProvider provider, String redirectAfter) {
        return createState(organizationId, provider, redirectAfter, null);
    }

    @Transactional
    public OAuthStateToken createState(UUID organizationId, MarketingProvider provider, String redirectAfter, String initiatedBy) {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        OAuthStateToken stateToken = OAuthStateToken.builder()
                .organizationId(organizationId)
                .initiatedBy(initiatedBy)
                .provider(provider)
                .stateToken(token)
                .redirectAfter(redirectAfter)
                .expiresAt(Instant.now().plus(STATE_TTL))
                .used(false)
                .build();
        return stateTokenRepository.save(stateToken);
    }

    @Transactional
    public OAuthStateToken validateAndConsume(String stateToken, MarketingProvider expectedProvider) {
        OAuthStateToken stored = stateTokenRepository.findByStateToken(stateToken)
                .orElseThrow(() -> new GoogleAdsIntegrationException(
                        HttpStatus.BAD_REQUEST, "INVALID_OAUTH_STATE", "Invalid OAuth state parameter."));

        if (stored.isUsed()) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_REQUEST, "OAUTH_STATE_ALREADY_USED", "OAuth state has already been consumed.");
        }
        if (stored.getExpiresAt().isBefore(Instant.now())) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_REQUEST, "OAUTH_STATE_EXPIRED", "OAuth state has expired. Please re-initiate authorization.");
        }
        if (stored.getProvider() != expectedProvider) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_REQUEST, "OAUTH_PROVIDER_MISMATCH", "OAuth state provider mismatch.");
        }

        stored.setUsed(true);
        return stateTokenRepository.save(stored);
    }
}
