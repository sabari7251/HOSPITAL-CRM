package com.example.hospitalcrmbackend.marketing.integrations.meta.repository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAdSet;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
public interface MetaAdSetRepository extends JpaRepository<MetaAdSet,UUID> {
    List<MetaAdSet> findAllByOrganizationIdAndCampaignId(UUID organizationId, UUID campaignId);
    Optional<MetaAdSet> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
