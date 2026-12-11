package com.example.hospitalcrmbackend.dashboard.dto;

import java.util.List;
import java.util.UUID;

public record DashboardSummaryResponse(
        KpiSummary kpis,
        List<StageCount> pipelineByStage,
        WeeklyLeadTrend weeklyLeadTrend,
        List<SourceCount> leadsBySource,
        InteractionsSummary interactionsSummary,
        List<ServiceDeskPerformance> serviceDeskPerformance
) {
    public record KpiSummary(
            long totalLeads,
            long activeLeads,
            long convertedLeads,
            int conversionRate,
            long totalContacts,
            long upcomingAppointments,
            long tomorrowAppointments,
            long activeGoogleCampaigns,
            long activeMetaCampaigns,
            long pendingAdApprovals,
            long assignedContentTasks,
            long pendingContentTasks,
            long totalUsers,
            long openFailureQueries
    ) {}

    public record StageCount(String stage, long count) {}

    public record WeeklyLeadTrend(
            List<String> categories,
            List<Long> newLeads,
            List<Long> qualifiedLeads,
            List<Long> convertedLeads
    ) {}

    public record SourceCount(String source, long count) {}

    public record InteractionsSummary(
            long callsToday,
            long emailsToday,
            long whatsAppToday,
            long totalToday
    ) {}

    public record ServiceDeskPerformance(
            UUID userId,
            String fullName,
            long assignedCount,
            long convertedCount
    ) {}
}
