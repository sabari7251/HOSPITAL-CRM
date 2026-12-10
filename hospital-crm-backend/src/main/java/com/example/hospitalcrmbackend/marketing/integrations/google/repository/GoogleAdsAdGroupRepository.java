package com.example.hospitalcrmbackend.marketing.integrations.google.repository;

import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAdGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GoogleAdsAdGroupRepository extends JpaRepository<GoogleAdsAdGroup, UUID> {
    Optional<GoogleAdsAdGroup> findByIdAndOrganizationId(UUID id, UUID organizationId);
    List<GoogleAdsAdGroup> findAllByOrganizationIdAndCampaignId(UUID organizationId, UUID campaignId);
    List<GoogleAdsAdGroup> findAllByOrganizationId(UUID organizationId);
}
