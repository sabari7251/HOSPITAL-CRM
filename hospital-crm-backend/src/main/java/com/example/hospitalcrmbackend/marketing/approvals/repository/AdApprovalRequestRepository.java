package com.example.hospitalcrmbackend.marketing.approvals.repository;

import com.example.hospitalcrmbackend.marketing.approvals.entity.AdApprovalRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AdApprovalRequestRepository extends JpaRepository<AdApprovalRequest, UUID> {
    List<AdApprovalRequest> findAllByOrganizationIdOrderByCreatedAtDesc(UUID organizationId);

    List<AdApprovalRequest> findAllByOrganizationIdAndStatusOrderByCreatedAtDesc(UUID organizationId, String status);

    Optional<AdApprovalRequest> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
