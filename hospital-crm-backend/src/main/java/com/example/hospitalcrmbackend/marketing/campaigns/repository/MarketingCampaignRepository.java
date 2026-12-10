package com.example.hospitalcrmbackend.marketing.campaigns.repository;

import com.example.hospitalcrmbackend.marketing.campaigns.entity.MarketingCampaign;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface MarketingCampaignRepository extends JpaRepository<MarketingCampaign, UUID> {

    Optional<MarketingCampaign> findByIdAndOrganizationId(UUID id, UUID organizationId);
    Optional<MarketingCampaign> findByOrganizationIdAndGoogleCampaignId(UUID organizationId, String googleCampaignId);

    @Query("""
            SELECT c FROM MarketingCampaign c
            WHERE c.organizationId = :organizationId
              AND (:status IS NULL OR c.status = :status)
              AND (:channelType IS NULL OR c.advertisingChannelType = :channelType)
              AND LOWER(c.name) LIKE :searchPattern
            """)
    Page<MarketingCampaign> findFiltered(@Param("organizationId") UUID organizationId,
                                         @Param("status") String status,
                                         @Param("channelType") String channelType,
                                         @Param("searchPattern") String searchPattern,
                                         Pageable pageable);
}
