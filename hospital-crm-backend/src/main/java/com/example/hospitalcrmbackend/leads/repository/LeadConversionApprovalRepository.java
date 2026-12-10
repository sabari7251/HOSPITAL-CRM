package com.example.hospitalcrmbackend.leads.repository;

import com.example.hospitalcrmbackend.leads.entity.LeadConversionApproval;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LeadConversionApprovalRepository extends JpaRepository<LeadConversionApproval, UUID> {
    List<LeadConversionApproval> findAllByOrganizationIdOrderByCreatedAtDesc(UUID organizationId);

    List<LeadConversionApproval> findAllByOrganizationIdAndStatusOrderByCreatedAtDesc(UUID organizationId, String status);

    Optional<LeadConversionApproval> findByIdAndOrganizationId(UUID id, UUID organizationId);

    boolean existsByOrganizationIdAndLeadIdAndStatus(UUID organizationId, UUID leadId, String status);
}
