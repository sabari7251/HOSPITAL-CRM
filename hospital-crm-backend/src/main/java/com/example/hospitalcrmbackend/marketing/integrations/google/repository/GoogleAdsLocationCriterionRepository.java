package com.example.hospitalcrmbackend.marketing.integrations.google.repository;

import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsLocationCriterion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GoogleAdsLocationCriterionRepository extends JpaRepository<GoogleAdsLocationCriterion, UUID> {
    Optional<GoogleAdsLocationCriterion> findByIdAndOrganizationId(UUID id, UUID organizationId);
    List<GoogleAdsLocationCriterion> findAllByOrganizationIdAndCampaignId(UUID organizationId, UUID campaignId);
}
