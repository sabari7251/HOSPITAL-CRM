package com.example.hospitalcrmbackend.marketing.integrations.meta.repository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAd;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
public interface MetaAdRepository extends JpaRepository<MetaAd,UUID> {
    List<MetaAd> findAllByOrganizationIdAndAdSetId(UUID organizationId, UUID adSetId);
    Optional<MetaAd> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
