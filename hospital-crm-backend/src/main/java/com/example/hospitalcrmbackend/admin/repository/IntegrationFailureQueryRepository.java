package com.example.hospitalcrmbackend.admin.repository;

import com.example.hospitalcrmbackend.admin.entity.AdProvider;
import com.example.hospitalcrmbackend.admin.entity.FailureStatus;
import com.example.hospitalcrmbackend.admin.entity.IntegrationFailureQuery;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface IntegrationFailureQueryRepository extends JpaRepository<IntegrationFailureQuery, UUID> {
    List<IntegrationFailureQuery> findByOrganizationIdOrderByCreatedAtDesc(UUID organizationId);
    List<IntegrationFailureQuery> findByOrganizationIdAndProviderOrderByCreatedAtDesc(UUID organizationId, AdProvider provider);
    List<IntegrationFailureQuery> findByOrganizationIdAndStatusOrderByCreatedAtDesc(UUID organizationId, FailureStatus status);
    Optional<IntegrationFailureQuery> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
