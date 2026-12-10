package com.example.hospitalcrmbackend.admin.repository;

import com.example.hospitalcrmbackend.admin.entity.CrmPermission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CrmPermissionRepository extends JpaRepository<CrmPermission, UUID> {
    List<CrmPermission> findAllByOrderByModuleAscCodeAsc();
    Optional<CrmPermission> findByCode(String code);
}
