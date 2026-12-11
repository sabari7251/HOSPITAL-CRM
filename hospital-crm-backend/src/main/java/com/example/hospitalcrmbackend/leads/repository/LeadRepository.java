package com.example.hospitalcrmbackend.leads.repository;

import com.example.hospitalcrmbackend.leads.entity.Lead;
import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LeadRepository extends JpaRepository<Lead, UUID> {
    Optional<Lead> findByIdAndOrganizationId(UUID id, UUID organizationId);

    List<Lead> findAllByOrganizationIdAndAppointmentDate(UUID organizationId, LocalDate appointmentDate);

    Page<Lead> findAllByOrganizationId(UUID organizationId, Pageable pageable);

    Page<Lead> findAllByOrganizationIdAndLeadStatus(UUID organizationId, LeadStatus leadStatus, Pageable pageable);

    Page<Lead> findAllByOrganizationIdAndAssignedToUserId(UUID organizationId, UUID assignedToUserId, Pageable pageable);

    Page<Lead> findAllByOrganizationIdAndLeadStatusAndAssignedToUserId(
            UUID organizationId, LeadStatus leadStatus, UUID assignedToUserId, Pageable pageable);

    @Query("""
            select l from Lead l
            where l.organizationId = :organizationId
              and l.assignedToUserId = :assignedToUserId
              and (lower(l.firstName) like :lowerPattern
                   or lower(coalesce(l.lastName, '')) like :lowerPattern
                   or lower(coalesce(l.email, '')) like :lowerPattern
                   or l.mobileNumber like :rawPattern)
            """)
    Page<Lead> searchByOrganizationIdAndAssignee(@Param("organizationId") UUID organizationId,
                                                 @Param("assignedToUserId") UUID assignedToUserId,
                                                 @Param("lowerPattern") String lowerPattern,
                                                 @Param("rawPattern") String rawPattern,
                                                 Pageable pageable);

    @Query("""
            select l from Lead l
            where l.organizationId = :organizationId
              and l.leadStatus = :status
              and l.assignedToUserId = :assignedToUserId
              and (lower(l.firstName) like :lowerPattern
                   or lower(coalesce(l.lastName, '')) like :lowerPattern
                   or lower(coalesce(l.email, '')) like :lowerPattern
                   or l.mobileNumber like :rawPattern)
            """)
    Page<Lead> searchByOrganizationIdAndStatusAndAssignee(@Param("organizationId") UUID organizationId,
                                                          @Param("status") LeadStatus status,
                                                          @Param("assignedToUserId") UUID assignedToUserId,
                                                          @Param("lowerPattern") String lowerPattern,
                                                          @Param("rawPattern") String rawPattern,
                                                          Pageable pageable);

    @Query("""
            select l from Lead l
            where l.organizationId = :organizationId
              and (lower(l.firstName) like :lowerPattern
                   or lower(coalesce(l.lastName, '')) like :lowerPattern
                   or lower(coalesce(l.email, '')) like :lowerPattern
                   or l.mobileNumber like :rawPattern)
            """)
    Page<Lead> searchByOrganizationId(@Param("organizationId") UUID organizationId,
                                      @Param("lowerPattern") String lowerPattern,
                                      @Param("rawPattern") String rawPattern,
                                      Pageable pageable);

    @Query("""
            select l from Lead l
            where l.organizationId = :organizationId
              and l.leadStatus = :status
              and (lower(l.firstName) like :lowerPattern
                   or lower(coalesce(l.lastName, '')) like :lowerPattern
                   or lower(coalesce(l.email, '')) like :lowerPattern
                   or l.mobileNumber like :rawPattern)
            """)
    Page<Lead> searchByOrganizationIdAndStatus(@Param("organizationId") UUID organizationId,
                                               @Param("status") LeadStatus status,
                                               @Param("lowerPattern") String lowerPattern,
                                               @Param("rawPattern") String rawPattern,
                                               Pageable pageable);

    boolean existsByOrganizationIdAndMarketingPlatformAndPlatformLeadId(
            UUID organizationId, String marketingPlatform, String platformLeadId);

    List<Lead> findAllByOrganizationIdAndCreatedAtBetween(UUID organizationId, Instant from, Instant to);
}
