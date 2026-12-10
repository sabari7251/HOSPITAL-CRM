package com.example.hospitalcrmbackend.admin.repository;

import com.example.hospitalcrmbackend.admin.entity.AdEngineConfig;
import com.example.hospitalcrmbackend.admin.entity.AdProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AdEngineConfigRepository extends JpaRepository<AdEngineConfig, UUID> {
    List<AdEngineConfig> findByOrganizationIdOrderByProviderAsc(UUID organizationId);
    Optional<AdEngineConfig> findByOrganizationIdAndProvider(UUID organizationId, AdProvider provider);
}
