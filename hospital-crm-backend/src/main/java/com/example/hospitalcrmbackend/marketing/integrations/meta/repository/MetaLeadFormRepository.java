package com.example.hospitalcrmbackend.marketing.integrations.meta.repository;

import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaLeadForm;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MetaLeadFormRepository extends JpaRepository<MetaLeadForm, UUID> {
    List<MetaLeadForm> findAllByOrganizationIdOrderByCreatedAtDesc(UUID organizationId);

    Optional<MetaLeadForm> findByIdAndOrganizationId(UUID id, UUID organizationId);

    Optional<MetaLeadForm> findByOrganizationIdAndExternalFormId(UUID organizationId, String externalFormId);
}
