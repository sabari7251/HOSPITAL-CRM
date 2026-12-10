package com.example.hospitalcrmbackend.admin.repository;

import com.example.hospitalcrmbackend.admin.entity.CrmRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CrmRoleRepository extends JpaRepository<CrmRole, UUID> {
    List<CrmRole> findByOrganizationIdOrderByNameAsc(UUID organizationId);
    Optional<CrmRole> findByIdAndOrganizationId(UUID id, UUID organizationId);
    Optional<CrmRole> findByOrganizationIdAndCode(UUID organizationId, String code);
    boolean existsByOrganizationIdAndCode(UUID organizationId, String code);
}
