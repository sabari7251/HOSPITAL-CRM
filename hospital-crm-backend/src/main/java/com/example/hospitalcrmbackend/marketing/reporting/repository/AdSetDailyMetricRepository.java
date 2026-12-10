package com.example.hospitalcrmbackend.marketing.reporting.repository;

import com.example.hospitalcrmbackend.marketing.reporting.entity.AdSetDailyMetric;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface AdSetDailyMetricRepository extends JpaRepository<AdSetDailyMetric, UUID> {
    List<AdSetDailyMetric> findByOrganizationIdAndMetricDateBetweenOrderByMetricDateAsc(
            UUID organizationId, LocalDate from, LocalDate to);
    List<AdSetDailyMetric> findByOrganizationIdAndCampaignIdAndMetricDateBetweenOrderByMetricDateAsc(
            UUID organizationId, String campaignId, LocalDate from, LocalDate to);
}
