package com.example.hospitalcrmbackend.contacts.repository;

import com.example.hospitalcrmbackend.contacts.entity.Contact;
import com.example.hospitalcrmbackend.contacts.entity.LifecycleStage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface ContactRepository extends JpaRepository<Contact, UUID> {
    Page<Contact> findAllByOrganizationId(UUID organizationId, Pageable pageable);
    Page<Contact> findAllByOrganizationIdAndLifecycleStage(UUID organizationId, LifecycleStage stage, Pageable pageable);
    Optional<Contact> findByIdAndOrganizationId(UUID id, UUID organizationId);
    Optional<Contact> findByOrganizationIdAndConvertedFromLeadId(UUID organizationId, UUID leadId);

    @Query("""
            SELECT c FROM Contact c
            WHERE c.organizationId = :orgId
              AND (:stage IS NULL OR c.lifecycleStage = :stage)
              AND (
                LOWER(c.firstName) LIKE :pattern
                OR LOWER(COALESCE(c.lastName, '')) LIKE :pattern
                OR LOWER(COALESCE(c.email, '')) LIKE :pattern
                OR c.mobileNumber LIKE :rawPattern
              )
            """)
    Page<Contact> searchContacts(
            @Param("orgId") UUID organizationId,
            @Param("stage") LifecycleStage stage,
            @Param("pattern") String pattern,
            @Param("rawPattern") String rawPattern,
            Pageable pageable);
}
