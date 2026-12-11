package com.example.hospitalcrmbackend.common.repository;

import com.example.hospitalcrmbackend.common.entity.CrmFollowUpTask;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CrmFollowUpTaskRepository extends JpaRepository<CrmFollowUpTask, UUID> {
    List<CrmFollowUpTask> findByOrganizationIdAndEntityTypeAndEntityIdOrderByCreatedAtDesc(
            UUID organizationId, String entityType, UUID entityId);
    Optional<CrmFollowUpTask> findByIdAndOrganizationId(UUID id, UUID organizationId);
    Page<CrmFollowUpTask> findByOrganizationIdOrderByCreatedAtDesc(UUID organizationId, Pageable pageable);
    Page<CrmFollowUpTask> findByOrganizationIdAndAssignedToUserIdOrderByCreatedAtDesc(
            UUID organizationId, UUID assignedToUserId, Pageable pageable);
    Page<CrmFollowUpTask> findByOrganizationIdAndStatusOrderByCreatedAtDesc(
            UUID organizationId, String status, Pageable pageable);
    Page<CrmFollowUpTask> findByOrganizationIdAndAssignedToUserIdAndStatusOrderByCreatedAtDesc(
            UUID organizationId, UUID assignedToUserId, String status, Pageable pageable);
}
