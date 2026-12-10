package com.example.hospitalcrmbackend.marketing.integrations.google.repository;

import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GoogleAdsAccountRepository extends JpaRepository<GoogleAdsAccount, UUID> {
    Optional<GoogleAdsAccount> findByOrganizationIdAndCustomerId(UUID organizationId, String customerId);
    Optional<GoogleAdsAccount> findByOrganizationIdAndSelectedTrue(UUID organizationId);
    List<GoogleAdsAccount> findAllByOrganizationId(UUID organizationId);
}
