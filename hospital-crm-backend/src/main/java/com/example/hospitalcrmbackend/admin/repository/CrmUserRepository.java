package com.example.hospitalcrmbackend.admin.repository;

import com.example.hospitalcrmbackend.admin.entity.CrmUser;
import com.example.hospitalcrmbackend.admin.entity.DepartmentType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CrmUserRepository extends JpaRepository<CrmUser, UUID> {
    List<CrmUser> findByOrganizationIdOrderByCreatedAtDesc(UUID organizationId);
    List<CrmUser> findByOrganizationIdAndDepartmentOrderByFullNameAsc(UUID organizationId, DepartmentType department);
    Optional<CrmUser> findByIdAndOrganizationId(UUID id, UUID organizationId);
    Optional<CrmUser> findByOrganizationIdAndEmailIgnoreCase(UUID organizationId, String email);
    Optional<CrmUser> findFirstByEmailIgnoreCase(String email);
    boolean existsByOrganizationIdAndEmailIgnoreCase(UUID organizationId, String email);
    long countByOrganizationIdAndRoleId(UUID organizationId, UUID roleId);
    long countByOrganizationIdAndDepartment(UUID organizationId, DepartmentType department);
}
