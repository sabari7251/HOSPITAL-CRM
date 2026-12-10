package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAd;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAdSet;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaCampaign;

import java.util.List;

public record MetaCampaignDetailResponse(
        MetaCampaign campaign,
        List<MetaAdSet> adSets,
        List<MetaAd> ads
) {
}
