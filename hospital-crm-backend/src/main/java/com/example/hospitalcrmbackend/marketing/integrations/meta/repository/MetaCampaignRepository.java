package com.example.hospitalcrmbackend.marketing.integrations.meta.repository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaCampaign;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
public interface MetaCampaignRepository extends JpaRepository<MetaCampaign,UUID> {
    List<MetaCampaign> findAllByOrganizationIdOrderByCreatedAtDesc(UUID organizationId);
    Optional<MetaCampaign> findByIdAndOrganizationId(UUID id, UUID organizationId);
    Optional<MetaCampaign> findByOrganizationIdAndExternalCampaignId(UUID organizationId, String externalCampaignId);
}
