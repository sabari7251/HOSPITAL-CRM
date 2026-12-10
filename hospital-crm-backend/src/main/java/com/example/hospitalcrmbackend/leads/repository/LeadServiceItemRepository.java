package com.example.hospitalcrmbackend.leads.repository;

import com.example.hospitalcrmbackend.leads.entity.LeadServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LeadServiceItemRepository extends JpaRepository<LeadServiceItem, UUID> {
    List<LeadServiceItem> findByOrganizationIdAndLeadIdOrderByCreatedAtDesc(UUID organizationId, UUID leadId);
    Optional<LeadServiceItem> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
