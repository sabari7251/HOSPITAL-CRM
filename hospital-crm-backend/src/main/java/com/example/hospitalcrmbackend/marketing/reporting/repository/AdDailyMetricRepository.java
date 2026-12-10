package com.example.hospitalcrmbackend.marketing.reporting.repository;

import com.example.hospitalcrmbackend.marketing.reporting.entity.AdDailyMetric;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface AdDailyMetricRepository extends JpaRepository<AdDailyMetric, UUID> {
    List<AdDailyMetric> findByOrganizationIdAndMetricDateBetweenOrderByMetricDateAsc(
            UUID organizationId, LocalDate from, LocalDate to);
    List<AdDailyMetric> findByOrganizationIdAndAdSetIdAndMetricDateBetweenOrderByMetricDateAsc(
            UUID organizationId, String adSetId, LocalDate from, LocalDate to);
}
