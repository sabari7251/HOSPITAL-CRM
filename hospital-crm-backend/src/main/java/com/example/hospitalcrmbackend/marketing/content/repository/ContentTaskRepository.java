package com.example.hospitalcrmbackend.marketing.content.repository;

import com.example.hospitalcrmbackend.marketing.content.entity.ContentTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ContentTaskRepository extends JpaRepository<ContentTask, UUID> {
    List<ContentTask> findByOrganizationIdOrderByCreatedAtDesc(UUID organizationId);
    List<ContentTask> findByOrganizationIdAndAssignedToUserIdOrderByCreatedAtDesc(UUID organizationId, UUID assignedToUserId);
    List<ContentTask> findByOrganizationIdAndStatusOrderByCreatedAtDesc(UUID organizationId, String status);
    Optional<ContentTask> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
