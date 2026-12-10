package com.example.hospitalcrmbackend.marketing.reporting.repository;

import com.example.hospitalcrmbackend.marketing.reporting.entity.CampaignDailyMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface CampaignDailyMetricRepository extends JpaRepository<CampaignDailyMetric, UUID> {
    List<CampaignDailyMetric> findAllByOrganizationIdAndProviderAndAccountIdAndMetricDateBetween(
            UUID organizationId, String provider, String accountId, LocalDate from, LocalDate to);

    List<CampaignDailyMetric> findAllByOrganizationIdAndProviderAndAccountIdAndReportingLevelAndBreakdownKeyAndMetricDateBetween(
            UUID organizationId, String provider, String accountId, String reportingLevel, String breakdownKey,
            LocalDate from, LocalDate to);

    List<CampaignDailyMetric> findAllByOrganizationIdAndMetricDateBetweenOrderByMetricDateDesc(
            UUID organizationId, LocalDate from, LocalDate to);

    List<CampaignDailyMetric> findAllByOrganizationIdAndProviderAndMetricDateBetweenOrderByMetricDateDesc(
            UUID organizationId, String provider, LocalDate from, LocalDate to);
}
