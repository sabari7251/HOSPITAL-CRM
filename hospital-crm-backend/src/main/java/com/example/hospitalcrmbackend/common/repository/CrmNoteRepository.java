package com.example.hospitalcrmbackend.common.repository;

import com.example.hospitalcrmbackend.common.entity.CrmNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CrmNoteRepository extends JpaRepository<CrmNote, UUID> {
    List<CrmNote> findByOrganizationIdAndEntityTypeAndEntityIdOrderByCreatedAtDesc(
            UUID organizationId, String entityType, UUID entityId);
    Optional<CrmNote> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
