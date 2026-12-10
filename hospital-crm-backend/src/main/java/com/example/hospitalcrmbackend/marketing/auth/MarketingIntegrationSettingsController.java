package com.example.hospitalcrmbackend.marketing.auth;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.auth.dto.MarketingIntegrationSettingsResponse;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingOAuthIntegration;
import com.example.hospitalcrmbackend.marketing.auth.repository.MarketingOAuthIntegrationRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAccountRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaSelectedAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/marketing/integrations")
@RequiredArgsConstructor
public class MarketingIntegrationSettingsController {
    private final OrganizationContext organizationContext;
    private final MarketingOAuthIntegrationRepository integrationRepository;
    private final GoogleAdsAccountRepository googleAccountRepository;
    private final MetaSelectedAccountRepository metaAccountRepository;

    @GetMapping
    public MarketingIntegrationSettingsResponse getSettings() {
        UUID organizationId = organizationContext.requireOrganizationId();
        var google = integrationRepository.findByOrganizationIdAndProvider(organizationId, MarketingProvider.GOOGLE)
                .map(integration -> provider(integration,
                        googleAccountRepository.findByOrganizationIdAndSelectedTrue(organizationId)
                                .map(account -> new String[]{account.getCustomerId(), account.getDescriptiveName()})
                                .orElse(null)))
                .orElseGet(() -> disconnected());
        var meta = integrationRepository.findByOrganizationIdAndProvider(organizationId, MarketingProvider.META)
                .map(integration -> provider(integration,
                        metaAccountRepository.findByOrganizationId(organizationId)
                                .map(account -> new String[]{account.getAdAccountId(), null})
                                .orElse(null)))
                .orElseGet(() -> disconnected());
        return new MarketingIntegrationSettingsResponse(organizationId, google, meta);
    }

    private MarketingIntegrationSettingsResponse.ProviderSettings provider(MarketingOAuthIntegration integration,
                                                                            String[] selectedAccount) {
        return new MarketingIntegrationSettingsResponse.ProviderSettings(
                integration.getStatus(), integration.getStatus() == com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus.CONNECTED,
                integration.getTokenExpiresAt(), integration.getExternalAccountEmail(), integration.getConnectedAt(),
                integration.getDisconnectedAt(), selectedAccount == null ? null : selectedAccount[0],
                selectedAccount == null ? null : selectedAccount[1]);
    }

    private MarketingIntegrationSettingsResponse.ProviderSettings disconnected() {
        return new MarketingIntegrationSettingsResponse.ProviderSettings(
                com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus.DISCONNECTED,
                false, null, null, null, null, null, null);
    }
}
