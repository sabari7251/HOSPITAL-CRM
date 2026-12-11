package com.example.hospitalcrmbackend.dashboard;

import com.example.hospitalcrmbackend.dashboard.dto.DashboardSummaryResponse;
import com.example.hospitalcrmbackend.dashboard.dto.DashboardSummaryResponse.*;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final JdbcTemplate jdbc;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(UUID organizationId, UUID userId, boolean isServiceDesk, boolean isContentManager) {
        // 1. Lead KPIs & Pipeline by Stage (scoped for Service Desk)
        Map<String, Long> stageCounts = new LinkedHashMap<>();
        for (String stage : List.of("NEW", "CONTACTED", "QUALIFIED", "CONVERTED")) {
            stageCounts.put(stage, 0L);
        }

        String stageSql = isServiceDesk
                ? "SELECT lead_status, COUNT(*) AS cnt FROM leads WHERE organization_id = ? AND assigned_to_user_id = ? GROUP BY lead_status"
                : "SELECT lead_status, COUNT(*) AS cnt FROM leads WHERE organization_id = ? GROUP BY lead_status";
        Object[] leadArgs = isServiceDesk ? new Object[]{organizationId, userId} : new Object[]{organizationId};

        jdbc.query(stageSql, rs -> {
            String st = rs.getString("lead_status");
            long cnt = rs.getLong("cnt");
            stageCounts.put(st, cnt);
        }, leadArgs);

        long totalLeads = stageCounts.values().stream().mapToLong(Long::longValue).sum();
        long activeLeads = stageCounts.getOrDefault("NEW", 0L)
                + stageCounts.getOrDefault("CONTACTED", 0L)
                + stageCounts.getOrDefault("QUALIFIED", 0L);
        long convertedLeads = stageCounts.getOrDefault("CONVERTED", 0L);
        int conversionRate = totalLeads > 0 ? (int) Math.round((convertedLeads * 100.0) / totalLeads) : 0;

        List<StageCount> pipelineByStage = List.of(
                new StageCount("NEW", stageCounts.getOrDefault("NEW", 0L)),
                new StageCount("CONTACTED", stageCounts.getOrDefault("CONTACTED", 0L)),
                new StageCount("QUALIFIED", stageCounts.getOrDefault("QUALIFIED", 0L)),
                new StageCount("CONVERTED", stageCounts.getOrDefault("CONVERTED", 0L))
        );

        // 2. Appointments & Contacts
        long totalContacts = queryCount("SELECT COUNT(*) FROM contacts WHERE organization_id = ?", organizationId);
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);

        long upcomingAppointments = isServiceDesk
                ? queryCount("SELECT COUNT(*) FROM leads WHERE organization_id = ? AND assigned_to_user_id = ? AND appointment_date >= ?", organizationId, userId, today)
                : queryCount("SELECT COUNT(*) FROM leads WHERE organization_id = ? AND appointment_date >= ?", organizationId, today);

        long tomorrowAppointments = isServiceDesk
                ? queryCount("SELECT COUNT(*) FROM leads WHERE organization_id = ? AND assigned_to_user_id = ? AND appointment_date = ?", organizationId, userId, tomorrow)
                : queryCount("SELECT COUNT(*) FROM leads WHERE organization_id = ? AND appointment_date = ?", organizationId, tomorrow);

        // 3. Campaigns, Approvals, Content Tasks, Users, Failure Queries
        long activeGoogleCampaigns = queryCount(
                "SELECT COUNT(*) FROM marketing_campaigns WHERE organization_id = ? AND status = 'ENABLED'", organizationId);
        long activeMetaCampaigns = queryCount(
                "SELECT COUNT(*) FROM meta_campaigns WHERE organization_id = ? AND status = 'ACTIVE'", organizationId);
        long pendingAdApprovals = queryCount(
                "SELECT COUNT(*) FROM ad_approval_requests WHERE organization_id = ? AND status = 'PENDING_APPROVAL'", organizationId);

        long assignedContentTasks = isContentManager
                ? queryCount("SELECT COUNT(*) FROM content_tasks WHERE organization_id = ? AND assigned_to_user_id = ?", organizationId, userId)
                : queryCount("SELECT COUNT(*) FROM content_tasks WHERE organization_id = ?", organizationId);
        long pendingContentTasks = isContentManager
                ? queryCount("SELECT COUNT(*) FROM content_tasks WHERE organization_id = ? AND assigned_to_user_id = ? AND status IN ('ASSIGNED', 'IN_PROGRESS', 'CHANGES_REQUESTED')", organizationId, userId)
                : queryCount("SELECT COUNT(*) FROM content_tasks WHERE organization_id = ? AND status IN ('ASSIGNED', 'IN_PROGRESS', 'CHANGES_REQUESTED')", organizationId);

        long totalUsers = queryCount("SELECT COUNT(*) FROM crm_users WHERE organization_id = ?", organizationId);
        long openFailureQueries = queryCount(
                "SELECT COUNT(*) FROM integration_failure_queries WHERE organization_id = ? AND status <> 'RESOLVED'", organizationId);

        KpiSummary kpis = new KpiSummary(
                totalLeads, activeLeads, convertedLeads, conversionRate,
                totalContacts, upcomingAppointments, tomorrowAppointments,
                activeGoogleCampaigns, activeMetaCampaigns, pendingAdApprovals,
                assignedContentTasks, pendingContentTasks,
                totalUsers, openFailureQueries
        );

        // 4. Weekly Lead Trend (last 4 weeks from DB)
        WeeklyLeadTrend weeklyTrend = buildWeeklyTrend(organizationId, userId, isServiceDesk);

        // 5. Leads by Source
        String sourceSql = isServiceDesk
                ? "SELECT COALESCE(NULLIF(marketing_platform, ''), NULLIF(lead_source, ''), 'DIRECT') AS src, COUNT(*) AS cnt " +
                  "FROM leads WHERE organization_id = ? AND assigned_to_user_id = ? GROUP BY src ORDER BY cnt DESC LIMIT 6"
                : "SELECT COALESCE(NULLIF(marketing_platform, ''), NULLIF(lead_source, ''), 'DIRECT') AS src, COUNT(*) AS cnt " +
                  "FROM leads WHERE organization_id = ? GROUP BY src ORDER BY cnt DESC LIMIT 6";
        List<SourceCount> leadsBySource = jdbc.query(sourceSql,
                (rs, rowNum) -> new SourceCount(rs.getString("src"), rs.getLong("cnt")),
                leadArgs);

        // 6. Interactions Today (from crm_notes + crm_follow_up_tasks)
        Instant startOfToday = today.atStartOfDay().toInstant(ZoneOffset.UTC);
        Map<String, Long> channelCounts = new LinkedHashMap<>();
        jdbc.query(
                "SELECT UPPER(channel) AS ch, COUNT(*) AS cnt FROM crm_notes WHERE organization_id = ? AND created_at >= ? GROUP BY UPPER(channel)",
                rs -> {
                    channelCounts.merge(rs.getString("ch"), rs.getLong("cnt"), Long::sum);
                },
                organizationId, Timestamp.from(startOfToday));
        jdbc.query(
                "SELECT UPPER(channel) AS ch, COUNT(*) AS cnt FROM crm_follow_up_tasks WHERE organization_id = ? AND created_at >= ? GROUP BY UPPER(channel)",
                rs -> {
                    channelCounts.merge(rs.getString("ch"), rs.getLong("cnt"), Long::sum);
                },
                organizationId, Timestamp.from(startOfToday));

        long callsToday = channelCounts.getOrDefault("CALL", 0L);
        long emailsToday = channelCounts.getOrDefault("EMAIL", 0L);
        long whatsAppToday = channelCounts.getOrDefault("WHATSAPP", 0L);
        long totalInteractions = channelCounts.values().stream().mapToLong(Long::longValue).sum();
        InteractionsSummary interactionsSummary = new InteractionsSummary(callsToday, emailsToday, whatsAppToday, totalInteractions);

        // 7. Individual Service Desk Performance (for Manager / Admin)
        List<ServiceDeskPerformance> serviceDeskPerf = isServiceDesk || isContentManager
                ? List.of()
                : jdbc.query(
                        "SELECT u.id, u.full_name, " +
                        "COUNT(l.id) AS assigned_cnt, " +
                        "COUNT(l.id) FILTER (WHERE l.lead_status = 'CONVERTED') AS converted_cnt " +
                        "FROM crm_users u " +
                        "LEFT JOIN leads l ON l.assigned_to_user_id = u.id AND l.organization_id = u.organization_id " +
                        "WHERE u.organization_id = ? AND u.department = 'SERVICE_DESK' " +
                        "GROUP BY u.id, u.full_name ORDER BY assigned_cnt DESC, u.full_name ASC",
                        (rs, rowNum) -> new ServiceDeskPerformance(
                                rs.getObject("id", UUID.class),
                                rs.getString("full_name"),
                                rs.getLong("assigned_cnt"),
                                rs.getLong("converted_cnt")),
                        organizationId);

        return new DashboardSummaryResponse(
                kpis, pipelineByStage, weeklyTrend, leadsBySource, interactionsSummary, serviceDeskPerf);
    }

    private WeeklyLeadTrend buildWeeklyTrend(UUID organizationId, UUID userId, boolean isServiceDesk) {
        List<String> categories = new ArrayList<>();
        List<Long> newLeads = new ArrayList<>();
        List<Long> qualifiedLeads = new ArrayList<>();
        List<Long> convertedLeads = new ArrayList<>();

        LocalDate today = LocalDate.now();
        for (int i = 3; i >= 0; i--) {
            LocalDate weekStart = today.minusWeeks(i + 1L).plusDays(1);
            LocalDate weekEnd = today.minusWeeks(i).plusDays(1);
            Timestamp startTs = Timestamp.from(weekStart.atStartOfDay().toInstant(ZoneOffset.UTC));
            Timestamp endTs = Timestamp.from(weekEnd.atStartOfDay().toInstant(ZoneOffset.UTC));

            categories.add("Week " + (4 - i));
            if (isServiceDesk) {
                newLeads.add(queryCount(
                        "SELECT COUNT(*) FROM leads WHERE organization_id = ? AND assigned_to_user_id = ? AND created_at >= ? AND created_at < ?",
                        organizationId, userId, startTs, endTs));
                qualifiedLeads.add(queryCount(
                        "SELECT COUNT(*) FROM leads WHERE organization_id = ? AND assigned_to_user_id = ? AND lead_status IN ('QUALIFIED', 'CONVERTED') AND updated_at >= ? AND updated_at < ?",
                        organizationId, userId, startTs, endTs));
                convertedLeads.add(queryCount(
                        "SELECT COUNT(*) FROM leads WHERE organization_id = ? AND assigned_to_user_id = ? AND lead_status = 'CONVERTED' AND COALESCE(converted_at, updated_at) >= ? AND COALESCE(converted_at, updated_at) < ?",
                        organizationId, userId, startTs, endTs));
            } else {
                newLeads.add(queryCount(
                        "SELECT COUNT(*) FROM leads WHERE organization_id = ? AND created_at >= ? AND created_at < ?",
                        organizationId, startTs, endTs));
                qualifiedLeads.add(queryCount(
                        "SELECT COUNT(*) FROM leads WHERE organization_id = ? AND lead_status IN ('QUALIFIED', 'CONVERTED') AND updated_at >= ? AND updated_at < ?",
                        organizationId, startTs, endTs));
                convertedLeads.add(queryCount(
                        "SELECT COUNT(*) FROM leads WHERE organization_id = ? AND lead_status = 'CONVERTED' AND COALESCE(converted_at, updated_at) >= ? AND COALESCE(converted_at, updated_at) < ?",
                        organizationId, startTs, endTs));
            }
        }
        return new WeeklyLeadTrend(categories, newLeads, qualifiedLeads, convertedLeads);
    }

    private long queryCount(String sql, Object... args) {
        Long count = jdbc.queryForObject(sql, Long.class, args);
        return count == null ? 0L : count;
    }
}
