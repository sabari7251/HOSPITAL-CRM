package com.example.hospitalcrmbackend.marketing.integrations.google.repository;

import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAdvertisement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GoogleAdsAdvertisementRepository extends JpaRepository<GoogleAdsAdvertisement, UUID> {
    Optional<GoogleAdsAdvertisement> findByIdAndOrganizationId(UUID id, UUID organizationId);
    List<GoogleAdsAdvertisement> findAllByOrganizationIdAndAdGroupId(UUID organizationId, UUID adGroupId);
}
