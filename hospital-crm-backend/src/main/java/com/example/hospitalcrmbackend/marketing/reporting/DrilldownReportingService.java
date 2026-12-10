package com.example.hospitalcrmbackend.marketing.reporting;

import com.example.hospitalcrmbackend.marketing.reporting.dto.AdMetricSummaryResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.AdSetMetricSummaryResponse;
import com.example.hospitalcrmbackend.marketing.reporting.entity.AdDailyMetric;
import com.example.hospitalcrmbackend.marketing.reporting.entity.AdSetDailyMetric;
import com.example.hospitalcrmbackend.marketing.reporting.repository.AdDailyMetricRepository;
import com.example.hospitalcrmbackend.marketing.reporting.repository.AdSetDailyMetricRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DrilldownReportingService {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final AdSetDailyMetricRepository adSetMetricRepository;
    private final AdDailyMetricRepository adMetricRepository;

    public List<AdSetMetricSummaryResponse> adSetMetrics(UUID organizationId, String campaignId, LocalDate from, LocalDate to) {
        List<AdSetDailyMetric> rows = StringUtils.hasText(campaignId)
                ? adSetMetricRepository.findByOrganizationIdAndCampaignIdAndMetricDateBetweenOrderByMetricDateAsc(
                        organizationId, campaignId.trim(), from, to)
                : adSetMetricRepository.findByOrganizationIdAndMetricDateBetweenOrderByMetricDateAsc(organizationId, from, to);

        Map<String, List<AdSetDailyMetric>> grouped = new LinkedHashMap<>();
        for (AdSetDailyMetric r : rows) {
            grouped.computeIfAbsent(r.getProvider().name() + "|" + r.getAdSetId(), k -> new ArrayList<>()).add(r);
        }

        List<AdSetMetricSummaryResponse> result = new ArrayList<>();
        for (List<AdSetDailyMetric> group : grouped.values()) {
            AdSetDailyMetric first = group.get(0);
            long impressions = group.stream().mapToLong(AdSetDailyMetric::getImpressions).sum();
            long clicks = group.stream().mapToLong(AdSetDailyMetric::getClicks).sum();
            BigDecimal spend = group.stream().map(AdSetDailyMetric::getSpend).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal conversions = group.stream()
                    .map(m -> m.getConversions() == null ? BigDecimal.ZERO : m.getConversions())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal ctr = impressions > 0
                    ? BigDecimal.valueOf(clicks).multiply(HUNDRED).divide(BigDecimal.valueOf(impressions), 4, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
            BigDecimal cpc = clicks > 0
                    ? spend.divide(BigDecimal.valueOf(clicks), 4, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
            result.add(new AdSetMetricSummaryResponse(
                    first.getProvider().name(), first.getAccountId(), first.getCampaignId(),
                    first.getAdSetId(), first.getAdSetName(), first.getStatus(), first.getCurrencyCode(),
                    impressions, clicks, spend, conversions, ctr, cpc
            ));
        }
        return result;
    }

    public List<AdMetricSummaryResponse> adMetrics(UUID organizationId, String adSetId, LocalDate from, LocalDate to) {
        List<AdDailyMetric> rows = StringUtils.hasText(adSetId)
                ? adMetricRepository.findByOrganizationIdAndAdSetIdAndMetricDateBetweenOrderByMetricDateAsc(
                        organizationId, adSetId.trim(), from, to)
                : adMetricRepository.findByOrganizationIdAndMetricDateBetweenOrderByMetricDateAsc(organizationId, from, to);

        Map<String, List<AdDailyMetric>> grouped = new LinkedHashMap<>();
        for (AdDailyMetric r : rows) {
            grouped.computeIfAbsent(r.getProvider().name() + "|" + r.getAdId(), k -> new ArrayList<>()).add(r);
        }

        List<AdMetricSummaryResponse> result = new ArrayList<>();
        for (List<AdDailyMetric> group : grouped.values()) {
            AdDailyMetric first = group.get(0);
            long impressions = group.stream().mapToLong(AdDailyMetric::getImpressions).sum();
            long clicks = group.stream().mapToLong(AdDailyMetric::getClicks).sum();
            BigDecimal spend = group.stream().map(AdDailyMetric::getSpend).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal conversions = group.stream()
                    .map(m -> m.getConversions() == null ? BigDecimal.ZERO : m.getConversions())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal ctr = impressions > 0
                    ? BigDecimal.valueOf(clicks).multiply(HUNDRED).divide(BigDecimal.valueOf(impressions), 4, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
            BigDecimal cpc = clicks > 0
                    ? spend.divide(BigDecimal.valueOf(clicks), 4, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
            result.add(new AdMetricSummaryResponse(
                    first.getProvider().name(), first.getAccountId(), first.getCampaignId(),
                    first.getAdSetId(), first.getAdId(), first.getAdName(), first.getStatus(),
                    first.getCurrencyCode(), impressions, clicks, spend, conversions, ctr, cpc
            ));
        }
        return result;
    }
}
