package com.example.hospitalcrmbackend.marketing.reporting.repository;

import com.example.hospitalcrmbackend.marketing.reporting.entity.ReportingSyncState;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReportingSyncStateRepository extends JpaRepository<ReportingSyncState,UUID> {
    Optional<ReportingSyncState> findByOrganizationIdAndProviderAndAccountId(UUID organizationId,String provider,String accountId);
    List<ReportingSyncState> findAllByOrganizationIdOrderByStartedAtDesc(UUID organizationId);
}
