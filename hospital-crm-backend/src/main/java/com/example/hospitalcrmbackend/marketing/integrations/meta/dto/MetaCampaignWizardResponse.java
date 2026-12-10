package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

import java.util.UUID;

public record MetaCampaignWizardResponse(
        UUID campaignId,
        String externalCampaignId,
        UUID adSetId,
        String externalAdSetId,
        UUID adId,
        String externalAdId,
        String status
) { }
