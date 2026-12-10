package com.example.hospitalcrmbackend.leads.repository;

import com.example.hospitalcrmbackend.leads.entity.LeadStageHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface LeadStageHistoryRepository extends JpaRepository<LeadStageHistory, UUID> {
    List<LeadStageHistory> findByOrganizationIdAndLeadIdOrderByCreatedAtDesc(UUID organizationId, UUID leadId);
}
