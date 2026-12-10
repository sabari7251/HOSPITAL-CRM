package com.example.hospitalcrmbackend.marketing.integrations.google.repository;

import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsKeyword;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GoogleAdsKeywordRepository extends JpaRepository<GoogleAdsKeyword, UUID> {
    Optional<GoogleAdsKeyword> findByIdAndOrganizationId(UUID id, UUID organizationId);
    List<GoogleAdsKeyword> findAllByOrganizationIdAndAdGroupId(UUID organizationId, UUID adGroupId);
}
