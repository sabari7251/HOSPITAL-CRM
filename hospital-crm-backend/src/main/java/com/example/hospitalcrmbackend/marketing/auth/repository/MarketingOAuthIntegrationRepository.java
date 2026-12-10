package com.example.hospitalcrmbackend.marketing.auth.repository;

import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingOAuthIntegration;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;
import java.util.List;
import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus;

public interface MarketingOAuthIntegrationRepository extends JpaRepository<MarketingOAuthIntegration, UUID> {
    Optional<MarketingOAuthIntegration> findByOrganizationIdAndProvider(UUID organizationId, MarketingProvider provider);
    List<MarketingOAuthIntegration> findAllByProviderAndStatus(MarketingProvider provider, OAuthIntegrationStatus status);
}
