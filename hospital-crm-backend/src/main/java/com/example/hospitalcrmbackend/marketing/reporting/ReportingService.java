package com.example.hospitalcrmbackend.marketing.reporting;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.leads.entity.Lead;
import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import com.example.hospitalcrmbackend.leads.repository.LeadRepository;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthIntegrationStatus;
import com.example.hospitalcrmbackend.marketing.auth.repository.MarketingOAuthIntegrationRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsService;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleOAuthService;
import com.example.hospitalcrmbackend.marketing.integrations.google.config.GoogleAdsProperties;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAccountRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.MetaIntegrationService;
import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaSelectedAccount;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaSelectedAccountRepository;
import com.example.hospitalcrmbackend.marketing.reporting.config.ReportingMetricsProperties;
import com.example.hospitalcrmbackend.marketing.reporting.dto.AdMetricSummaryResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.AdSetMetricSummaryResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.CampaignCrmOverviewResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.GoogleCampaignMetricResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.MetaCampaignMetricResponse;
import com.example.hospitalcrmbackend.marketing.reporting.dto.ReportingSyncResponse;
import com.example.hospitalcrmbackend.marketing.reporting.entity.AdDailyMetric;
import com.example.hospitalcrmbackend.marketing.reporting.entity.AdSetDailyMetric;
import com.example.hospitalcrmbackend.marketing.reporting.entity.CampaignDailyMetric;
import com.example.hospitalcrmbackend.marketing.reporting.entity.ReportingSyncState;
import com.example.hospitalcrmbackend.marketing.reporting.repository.AdDailyMetricRepository;
import com.example.hospitalcrmbackend.marketing.reporting.repository.AdSetDailyMetricRepository;
import com.example.hospitalcrmbackend.marketing.reporting.repository.CampaignDailyMetricRepository;
import com.example.hospitalcrmbackend.marketing.reporting.repository.ReportingSyncStateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import tools.jackson.databind.JsonNode;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ReportingService {
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final GoogleAdsService googleAdsService;
    private final GoogleOAuthService googleOAuthService;
    private final GoogleAdsAccountRepository googleAccounts;
    private final GoogleAdsProperties googleAdsProperties;
    private final MetaIntegrationService metaService;
    private final MetaSelectedAccountRepository metaAccounts;
    private final MetaProperties metaProperties;
    private final MarketingOAuthIntegrationRepository integrations;
    private final CampaignDailyMetricRepository metricRepository;
    private final ReportingSyncStateRepository syncRepository;
    private final ReportingMetricsProperties metricsProperties;
    private final LeadRepository leadRepository;

    public List<ReportingSyncResponse> sync(UUID organizationId, MarketingProvider provider, LocalDate from, LocalDate to) {
        validateRange(from, to);
        List<ReportingSyncResponse> results = new ArrayList<>();
        if (provider == null || provider == MarketingProvider.GOOGLE) {
            if (integrations.findByOrganizationIdAndProvider(organizationId, MarketingProvider.GOOGLE)
                    .filter(i -> i.getStatus() == OAuthIntegrationStatus.CONNECTED).isPresent()) {
                results.add(syncGoogle(organizationId, from, to));
            }
        }
        if (provider == null || provider == MarketingProvider.META) {
            if (integrations.findByOrganizationIdAndProvider(organizationId, MarketingProvider.META)
                    .filter(i -> i.getStatus() == OAuthIntegrationStatus.CONNECTED).isPresent()) {
                results.add(syncMeta(organizationId, from, to));
            }
        }
        if (provider == MarketingProvider.LINKEDIN) {
            throw error("REPORTING_PROVIDER_UNSUPPORTED", "Reporting sync is not implemented for this provider.");
        }
        if (results.isEmpty()) {
            throw error("REPORTING_INTEGRATION_NOT_CONNECTED", "Connect the requested ad platform before syncing reports.");
        }
        return results;
    }

    public List<ReportingSyncResponse> syncConnected(MarketingProvider provider, LocalDate from, LocalDate to) {
        List<ReportingSyncResponse> results = new ArrayList<>();
        integrations.findAllByProviderAndStatus(provider, OAuthIntegrationStatus.CONNECTED).forEach(i -> {
            try {
                results.add(sync(i.getOrganizationId(), provider, from, to).getFirst());
            } catch (RuntimeException ex) {
                /* state is saved by the account sync; scheduler proceeds for other organizations */
            }
        });
        return results;
    }

    public List<CampaignDailyMetric> metrics(UUID organizationId, LocalDate from, LocalDate to) {
        validateRange(from, to);
        return metricRepository.findAllByOrganizationIdAndMetricDateBetweenOrderByMetricDateDesc(organizationId, from, to);
    }

    public List<GoogleCampaignMetricResponse> googleMetrics(UUID organizationId, LocalDate from, LocalDate to) {
        validateRange(from, to);
        return metricRepository
                .findAllByOrganizationIdAndProviderAndMetricDateBetweenOrderByMetricDateDesc(organizationId, "GOOGLE", from, to)
                .stream()
                .map(GoogleCampaignMetricResponse::from)
                .toList();
    }

    public List<MetaCampaignMetricResponse> metaMetrics(UUID organizationId, LocalDate from, LocalDate to) {
        validateRange(from, to);
        return metricRepository
                .findAllByOrganizationIdAndProviderAndMetricDateBetweenOrderByMetricDateDesc(organizationId, "META", from, to)
                .stream()
                .map(MetaCampaignMetricResponse::from)
                .toList();
    }

    public List<CampaignCrmOverviewResponse> crmOverview(UUID organizationId, LocalDate from, LocalDate to,
                                                         MarketingProvider provider) {
        validateRange(from, to);
        List<CampaignDailyMetric> metrics = provider == null
                ? metricRepository.findAllByOrganizationIdAndMetricDateBetweenOrderByMetricDateDesc(organizationId, from, to)
                : metricRepository.findAllByOrganizationIdAndProviderAndMetricDateBetweenOrderByMetricDateDesc(
                        organizationId, provider.name(), from, to);

        Instant startInstant = from.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant endInstant = to.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        List<Lead> leads = leadRepository.findAllByOrganizationIdAndCreatedAtBetween(organizationId, startInstant, endInstant);

        Map<String, List<Lead>> leadsByPlatformCampaign = new HashMap<>();
        for (Lead lead : leads) {
            if (StringUtils.hasText(lead.getMarketingPlatform()) && StringUtils.hasText(lead.getCampaignId())) {
                String k = lead.getMarketingPlatform().toUpperCase(Locale.ROOT) + "|" + lead.getCampaignId();
                leadsByPlatformCampaign.computeIfAbsent(k, ignored -> new ArrayList<>()).add(lead);
            }
        }

        // Group strictly by (provider, accountId, campaignId, currencyCode) to avoid cross-currency aggregation
        Map<String, List<CampaignDailyMetric>> grouped = new LinkedHashMap<>();
        for (CampaignDailyMetric m : metrics) {
            String groupKey = m.getProvider() + "|" + m.getAccountId() + "|" + m.getCampaignId() + "|"
                    + (m.getCurrencyCode() == null ? "" : m.getCurrencyCode());
            grouped.computeIfAbsent(groupKey, ignored -> new ArrayList<>()).add(m);
        }

        List<CampaignCrmOverviewResponse> overview = new ArrayList<>();
        for (List<CampaignDailyMetric> rows : grouped.values()) {
            CampaignDailyMetric first = rows.getFirst();
            long impressions = rows.stream().mapToLong(CampaignDailyMetric::getImpressions).sum();
            long clicks = rows.stream().mapToLong(CampaignDailyMetric::getClicks).sum();
            BigDecimal spend = rows.stream().map(CampaignDailyMetric::getSpend).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal conversions = sumNullable(rows.stream().map(CampaignDailyMetric::getConversions).toList());
            Long leadActions = sumNullableLong(rows.stream().map(CampaignDailyMetric::getLeadActions).toList());

            List<Lead> campaignLeads = leadsByPlatformCampaign.getOrDefault(
                    first.getProvider().toUpperCase(Locale.ROOT) + "|" + first.getCampaignId(), List.of());
            long crmLeadsCaptured = campaignLeads.size();
            long qualifiedLeads = campaignLeads.stream()
                    .filter(l -> l.getLeadStatus() == LeadStatus.QUALIFIED || l.getLeadStatus() == LeadStatus.CONVERTED)
                    .count();
            long convertedPatients = campaignLeads.stream()
                    .filter(l -> l.getLeadStatus() == LeadStatus.CONVERTED)
                    .count();
            BigDecimal crmRevenue = campaignLeads.stream()
                    .map(Lead::getConversionValue)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal crmCpl = crmLeadsCaptured > 0
                    ? spend.divide(BigDecimal.valueOf(crmLeadsCaptured), 2, RoundingMode.HALF_UP)
                    : null;
            BigDecimal qualifiedRate = crmLeadsCaptured > 0
                    ? BigDecimal.valueOf(qualifiedLeads).multiply(HUNDRED).divide(BigDecimal.valueOf(crmLeadsCaptured), 2, RoundingMode.HALF_UP)
                    : null;
            BigDecimal patientRate = crmLeadsCaptured > 0
                    ? BigDecimal.valueOf(convertedPatients).multiply(HUNDRED).divide(BigDecimal.valueOf(crmLeadsCaptured), 2, RoundingMode.HALF_UP)
                    : null;

            overview.add(new CampaignCrmOverviewResponse(
                    first.getProvider(), first.getAccountId(), first.getCampaignId(), first.getCampaignName(),
                    first.getCurrencyCode(), impressions, clicks, spend, conversions, leadActions,
                    crmLeadsCaptured, qualifiedLeads, convertedPatients, crmCpl, qualifiedRate, patientRate, crmRevenue));
        }
        return overview;
    }

    public List<ReportingSyncResponse> syncStates(UUID organizationId) {
        return syncRepository.findAllByOrganizationIdOrderByStartedAtDesc(organizationId).stream().map(this::response).toList();
    }

    private ReportingSyncResponse syncGoogle(UUID org, LocalDate from, LocalDate to) {
        GoogleAdsAccount account = googleAccounts.findByOrganizationIdAndSelectedTrue(org)
                .orElseThrow(() -> error("GOOGLE_ADS_ACCOUNT_NOT_SELECTED", "Select a Google Ads account before syncing reports."));
        ReportingSyncState state = begin(org, "GOOGLE", account.getCustomerId(), from, to);
        String level = metricsProperties.getDefaultLevel();
        String breakdownKey = metricsProperties.getDefaultBreakdownKey();
        long divisor = metricsProperties.getGoogle().getMicrosDivisor();
        String attributionContext = "apiVersion=" + googleAdsProperties.getApiVersion() + ",level=" + level + ",range=" + from + ".." + to;
        try {
            googleOAuthService.requireConnectedIntegration(org);
            var rows = googleAdsService.getExtendedCampaignMetrics(
                    org, account.getCustomerId(), from, to, metricsProperties.getGoogle().getFields());
            Map<String, CampaignDailyMetric> existing = index(
                    metricRepository.findAllByOrganizationIdAndProviderAndAccountIdAndReportingLevelAndBreakdownKeyAndMetricDateBetween(
                            org, "GOOGLE", account.getCustomerId(), level, breakdownKey, from, to));
            for (var row : rows) {
                String key = key(row.campaignId(), row.date());
                BigDecimal spend = BigDecimal.valueOf(row.costMicros()).divide(BigDecimal.valueOf(divisor), 6, RoundingMode.HALF_UP);
                BigDecimal conversions = nullableDecimal(row.conversions());
                BigDecimal ctr = nullableDecimal(row.ctr());
                BigDecimal cpc = microsToCurrency(row.averageCpcMicros(), divisor);
                BigDecimal cpm = microsToCurrency(row.averageCpmMicros(), divisor);
                BigDecimal costPerConversion = microsToCurrency(row.costPerConversionMicros(), divisor);

                CampaignDailyMetric metric = existing.get(key);
                if (metric == null) {
                    metric = new CampaignDailyMetric(org, "GOOGLE", account.getCustomerId(), row.campaignId(),
                            row.campaignName(), row.status(), row.date(), account.getCurrencyCode(),
                            row.impressions(), null, row.clicks(), null, spend, conversions, ctr, cpc, cpm, null);
                } else {
                    metric.refresh(row.campaignName(), row.status(), account.getCurrencyCode(),
                            row.impressions(), null, row.clicks(), null, spend, conversions, ctr, cpc, cpm, null);
                }
                BigDecimal conversionsValue = nullableDecimal(row.conversionsValue());
                BigDecimal conversionsValuePerCost = (conversionsValue != null && spend.compareTo(BigDecimal.ZERO) > 0)
                        ? conversionsValue.divide(spend, 6, RoundingMode.HALF_UP)
                        : null;
                metric.applyExtendedDetails(
                        level, breakdownKey, costPerConversion,
                        conversionsValue,
                        conversionsValuePerCost,
                        nullableDecimal(row.viewThroughConversions()),
                        row.interactions(),
                        nullableDecimal(row.interactionRate()),
                        row.invalidClicks(),
                        nullableDecimal(row.invalidClickRate()),
                        null, null, null, null, null, null, null,
                        attributionContext, row.rawPayload());
                metricRepository.save(metric);
            }
            state.complete(rows.size());
        } catch (RuntimeException ex) {
            state.fail(safeMessage(ex));
        }
        return response(syncRepository.save(state));
    }

    private ReportingSyncResponse syncMeta(UUID org, LocalDate from, LocalDate to) {
        MetaSelectedAccount account = metaAccounts.findByOrganizationId(org)
                .orElseThrow(() -> error("META_ACCOUNT_NOT_SELECTED", "Select a Meta ad account before syncing reports."));
        ReportingSyncState state = begin(org, "META", account.getAdAccountId(), from, to);
        String level = metricsProperties.getDefaultLevel();
        String breakdownKey = metricsProperties.getDefaultBreakdownKey();
        var metaCfg = metricsProperties.getMeta();
        String attributionContext = "apiVersion=" + metaProperties.getGraphApiVersion() + ",level=" + metaCfg.getLevel() + ",range=" + from + ".." + to;
        try {
            Map<String, CampaignDailyMetric> existing = index(
                    metricRepository.findAllByOrganizationIdAndProviderAndAccountIdAndReportingLevelAndBreakdownKeyAndMetricDateBetween(
                            org, "META", account.getAdAccountId(), level, breakdownKey, from, to));
            String after = null;
            int count = 0;
            do {
                JsonNode page = metaService.campaignInsights(org, from, to, after, metaCfg);
                for (JsonNode row : page.path("data")) {
                    String campaignId = text(row, "campaign_id");
                    String dateText = text(row, "date_start");
                    if (!StringUtils.hasText(campaignId) || !StringUtils.hasText(dateText)) continue;
                    LocalDate date = LocalDate.parse(dateText);
                    String key = key(campaignId, date);
                    long impressions = longValue(row, "impressions");
                    long clicks = longValue(row, "clicks");
                    BigDecimal spend = decimal(row, "spend", BigDecimal.ZERO);
                    BigDecimal conversions = decimal(row, "conversions", null);
                    BigDecimal ctr = decimal(row, "ctr", null);
                    BigDecimal cpc = decimal(row, "cpc", null);
                    BigDecimal cpm = decimal(row, "cpm", null);
                    BigDecimal frequency = decimal(row, "frequency", null);
                    Long reach = nullableLong(row, "reach");
                    Long linkClicks = nullableLong(row, "inline_link_clicks");
                    String name = text(row, "campaign_name");

                    BigDecimal inlineLinkClickCtr = decimal(row, "inline_link_click_ctr", null);
                    Long outboundClicks = extractMetaActionLong(row.path("outbound_clicks"), metaCfg.getOutboundClickActionTypes());
                    BigDecimal costPerOutboundClick = extractMetaActionDecimal(row.path("cost_per_outbound_click"), metaCfg.getOutboundClickActionTypes());
                    Long landingPageViews = extractMetaActionLong(row.path("actions"), metaCfg.getLandingPageViewActionTypes());
                    BigDecimal costPerLandingPageView = extractMetaActionDecimal(row.path("cost_per_action_type"), metaCfg.getLandingPageViewActionTypes());
                    Long leadActions = extractMetaActionLong(row.path("actions"), metaCfg.getLeadActionTypes());
                    BigDecimal costPerLeadAction = extractMetaActionDecimal(row.path("cost_per_action_type"), metaCfg.getLeadActionTypes());

                    CampaignDailyMetric metric = existing.get(key);
                    if (metric == null) {
                        metric = new CampaignDailyMetric(org, "META", account.getAdAccountId(), campaignId, name, null,
                                date, account.getCurrencyCode(), impressions, reach, clicks, linkClicks, spend,
                                conversions, ctr, cpc, cpm, frequency);
                    } else {
                        metric.refresh(name, null, account.getCurrencyCode(), impressions, reach, clicks, linkClicks,
                                spend, conversions, ctr, cpc, cpm, frequency);
                    }
                    metric.applyExtendedDetails(
                            level, breakdownKey, costPerLeadAction,
                            null, null, null, null, null, null, null,
                            inlineLinkClickCtr, outboundClicks, costPerOutboundClick,
                            landingPageViews, costPerLandingPageView, leadActions, costPerLeadAction,
                            attributionContext, row.toString());
                    metricRepository.save(metric);
                    count++;
                }
                after = text(page.path("paging").path("cursors"), "after");
            } while (StringUtils.hasText(after));
            state.complete(count);
        } catch (RuntimeException ex) {
            state.fail(safeMessage(ex));
        }
        return response(syncRepository.save(state));
    }

    private ReportingSyncState begin(UUID org, String provider, String account, LocalDate from, LocalDate to) {
        ReportingSyncState state = syncRepository.findByOrganizationIdAndProviderAndAccountId(org, provider, account)
                .orElseGet(() -> new ReportingSyncState(org, provider, account, from, to));
        state.begin(from, to);
        return syncRepository.save(state);
    }

    private Map<String, CampaignDailyMetric> index(List<CampaignDailyMetric> rows) {
        Map<String, CampaignDailyMetric> result = new HashMap<>();
        rows.forEach(m -> result.put(key(m.getCampaignId(), m.getMetricDate()), m));
        return result;
    }

    private String key(String campaignId, LocalDate date) {
        return campaignId + "|" + date;
    }

    private void validateRange(LocalDate from, LocalDate to) {
        if (from == null || to == null || to.isBefore(from)) {
            throw new IllegalArgumentException("Report date range is invalid.");
        }
        if (to.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Report end date cannot be in the future.");
        }
    }

    private ReportingSyncResponse response(ReportingSyncState s) {
        return new ReportingSyncResponse(s.getId(), s.getOrganizationId(), s.getProvider(), s.getAccountId(),
                s.getStatus(), s.getRangeStart(), s.getRangeEnd(), s.getStartedAt(), s.getCompletedAt(),
                s.getRecordsSynced(), s.getErrorMessage());
    }

    private String safeMessage(Exception ex) {
        String message = ex.getMessage();
        return message == null ? ex.getClass().getSimpleName() : message.substring(0, Math.min(message.length(), 2000));
    }

    private BigDecimal microsToCurrency(Double micros, long divisor) {
        if (micros == null) return null;
        return BigDecimal.valueOf(micros).divide(BigDecimal.valueOf(divisor), 6, RoundingMode.HALF_UP);
    }

    private BigDecimal nullableDecimal(Double value) {
        return value == null ? null : BigDecimal.valueOf(value);
    }

    private Long extractMetaActionLong(JsonNode node, List<String> prioritizedActionTypes) {
        BigDecimal value = extractMetaActionDecimal(node, prioritizedActionTypes);
        return value == null ? null : value.longValue();
    }

    private BigDecimal extractMetaActionDecimal(JsonNode node, List<String> prioritizedActionTypes) {
        if (node == null || node.isMissingNode() || node.isNull()) return null;
        if (node.isValueNode()) {
            try { return new BigDecimal(node.asText()); } catch (Exception ex) { return null; }
        }
        if (!node.isArray() || prioritizedActionTypes == null) return null;
        for (String targetType : prioritizedActionTypes) {
            for (JsonNode item : node) {
                if (targetType.equals(text(item, "action_type"))) {
                    return decimal(item, "value", null);
                }
            }
        }
        return null;
    }

    private BigDecimal sumNullable(List<BigDecimal> values) {
        BigDecimal sum = null;
        for (BigDecimal v : values) {
            if (v != null) sum = (sum == null) ? v : sum.add(v);
        }
        return sum;
    }

    private Long sumNullableLong(List<Long> values) {
        Long sum = null;
        for (Long v : values) {
            if (v != null) sum = (sum == null) ? v : sum + v;
        }
        return sum;
    }

    private String text(JsonNode node, String name) {
        JsonNode value = node.path(name);
        return value.isMissingNode() || value.isNull() ? null : value.asText();
    }

    private long longValue(JsonNode node, String name) {
        try { return Long.parseLong(text(node, name)); } catch (Exception ex) { return 0; }
    }

    private Long nullableLong(JsonNode node, String name) {
        try { String value = text(node, name); return value == null ? null : Long.parseLong(value); } catch (Exception ex) { return null; }
    }

    private BigDecimal decimal(JsonNode node, String name, BigDecimal fallback) {
        try { String value = text(node, name); return value == null ? fallback : new BigDecimal(value); } catch (Exception ex) { return fallback; }
    }

    private GoogleAdsIntegrationException error(String code, String message) {
        return new GoogleAdsIntegrationException(HttpStatus.PRECONDITION_FAILED, code, message);
    }
}
