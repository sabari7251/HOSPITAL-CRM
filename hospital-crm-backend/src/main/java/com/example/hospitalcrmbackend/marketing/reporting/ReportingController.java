package com.example.hospitalcrmbackend.marketing.reporting;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.reporting.dto.AdMetricSummaryResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.AdSetMetricSummaryResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.CampaignCrmOverviewResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.GoogleCampaignMetricResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.MetaCampaignMetricResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.ReportingSyncRequest;
import com.example.hospitalcrmbackend.marketing.reporting.dto.ReportingSyncResponse;
import com.example.hospitalcrmbackend.marketing.reporting.entity.CampaignDailyMetric;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/marketing/reporting")
@RequiredArgsConstructor
public class ReportingController {
    private final ReportingService reportingService;
    private final DrilldownReportingService drilldownReportingService;
    private final OrganizationContext organizationContext;

    @PostMapping("/sync")
    public ResponseEntity<List<ReportingSyncResponse>> sync(@Valid @RequestBody ReportingSyncRequest request) {
        return ResponseEntity.ok(reportingService.sync(organizationContext.requireOrganizationId(),
                request.provider(), request.from(), request.to()));
    }

    @GetMapping("/metrics")
    public ResponseEntity<List<CampaignDailyMetric>> metrics(@RequestParam LocalDate from, @RequestParam LocalDate to) {
        return ResponseEntity.ok(reportingService.metrics(organizationContext.requireOrganizationId(), from, to));
    }

    @GetMapping("/google")
    public ResponseEntity<List<GoogleCampaignMetricResponse>> googleMetrics(@RequestParam LocalDate from,
                                                                            @RequestParam LocalDate to) {
        return ResponseEntity.ok(reportingService.googleMetrics(organizationContext.requireOrganizationId(), from, to));
    }

    @GetMapping("/meta")
    public ResponseEntity<List<MetaCampaignMetricResponse>> metaMetrics(@RequestParam LocalDate from,
                                                                        @RequestParam LocalDate to) {
        return ResponseEntity.ok(reportingService.metaMetrics(organizationContext.requireOrganizationId(), from, to));
    }

    @GetMapping("/overview")
    public ResponseEntity<List<CampaignCrmOverviewResponse>> overview(
            @RequestParam LocalDate from,
            @RequestParam LocalDate to,
            @RequestParam(required = false) MarketingProvider provider) {
        return ResponseEntity.ok(reportingService.crmOverview(
                organizationContext.requireOrganizationId(), from, to, provider));
    }

    @GetMapping("/sync-status")
    public ResponseEntity<List<ReportingSyncResponse>> syncStatus() {
        return ResponseEntity.ok(reportingService.syncStates(organizationContext.requireOrganizationId()));
    }

    @GetMapping("/ad-sets")
    public ResponseEntity<List<AdSetMetricSummaryResponse>> adSetMetrics(
            @RequestParam(required = false) String campaignId,
            @RequestParam LocalDate from,
            @RequestParam LocalDate to) {
        return ResponseEntity.ok(drilldownReportingService.adSetMetrics(
                organizationContext.requireOrganizationId(), campaignId, from, to));
    }

    @GetMapping("/ads")
    public ResponseEntity<List<AdMetricSummaryResponse>> adMetrics(
            @RequestParam(required = false) String adSetId,
            @RequestParam LocalDate from,
            @RequestParam LocalDate to) {
        return ResponseEntity.ok(drilldownReportingService.adMetrics(
                organizationContext.requireOrganizationId(), adSetId, from, to));
    }
}
