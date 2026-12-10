package com.example.hospitalcrmbackend.marketing.integrations.google.repository;

import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsCampaignBudget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GoogleAdsCampaignBudgetRepository extends JpaRepository<GoogleAdsCampaignBudget, UUID> {
    Optional<GoogleAdsCampaignBudget> findByIdAndOrganizationId(UUID id, UUID organizationId);
    List<GoogleAdsCampaignBudget> findAllByOrganizationIdAndGoogleAdsAccountId(UUID organizationId, UUID googleAdsAccountId);
    List<GoogleAdsCampaignBudget> findAllByOrganizationId(UUID organizationId);
}
