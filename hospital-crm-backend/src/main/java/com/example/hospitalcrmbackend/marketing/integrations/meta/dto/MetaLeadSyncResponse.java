package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

public record MetaLeadSyncResponse(
        String externalFormId,
        int fetchedCount,
        int createdCount,
        int skippedDuplicates,
        int failedCount
) {
}
