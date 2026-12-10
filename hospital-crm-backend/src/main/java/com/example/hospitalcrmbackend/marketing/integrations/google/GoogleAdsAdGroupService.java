package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.campaigns.CampaignService;
import com.example.hospitalcrmbackend.marketing.campaigns.entity.MarketingCampaign;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AdGroupResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateAdGroupRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.UpdateAdGroupRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAdGroup;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAdGroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GoogleAdsAdGroupService {

    private final GoogleAdsAccountService accountService;
    private final CampaignService campaignService;
    private final GoogleAdsService googleAdsService;
    private final GoogleAdsAdGroupRepository adGroupRepository;

    private static final Map<String, String> CHANNEL_TO_AD_GROUP_TYPE = Map.of(
            "SEARCH", "SEARCH_STANDARD",
            "DISPLAY", "DISPLAY_STANDARD",
            "SHOPPING", "SHOPPING_PRODUCT_ADS",
            "VIDEO", "VIDEO_TRUE_VIEW_IN_STREAM"
    );

    private static String resolveAdGroupType(String requestedType, String channelType) {
        if (StringUtils.hasText(requestedType)) {
            return requestedType.trim().toUpperCase(Locale.ROOT);
        }
        String normalizedChannel = channelType == null ? "SEARCH" : channelType.trim().toUpperCase(Locale.ROOT);
        if ("PERFORMANCE_MAX".equals(normalizedChannel)) {
            throw new IllegalArgumentException("Performance Max campaigns use Asset Groups rather than standard Ad Groups.");
        }
        return CHANNEL_TO_AD_GROUP_TYPE.getOrDefault(normalizedChannel, "SEARCH_STANDARD");
    }

    @Transactional
    public AdGroupResponse createAdGroup(UUID organizationId, CreateAdGroupRequest request) {
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        MarketingCampaign campaign = campaignService.requireCampaign(organizationId, request.campaignId());

        String adGroupType = resolveAdGroupType(request.adGroupType(), campaign.getAdvertisingChannelType());
        String status = StringUtils.hasText(request.status()) ? request.status() : "ENABLED";

        GoogleAdsService.CreatedResource created = googleAdsService.createAdGroup(
                organizationId,
                account.getCustomerId(),
                campaign.getGoogleResourceName(),
                request.name().trim(),
                adGroupType,
                request.cpcBidMicros(),
                status
        );

        GoogleAdsAdGroup entity = GoogleAdsAdGroup.builder()
                .organizationId(organizationId)
                .campaignId(campaign.getId())
                .googleAdGroupId(created.id())
                .resourceName(created.resourceName())
                .name(request.name().trim())
                .adGroupType(adGroupType)
                .cpcBidMicros(request.cpcBidMicros())
                .status(status)
                .build();

        return toResponse(adGroupRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public AdGroupResponse getAdGroup(UUID organizationId, UUID adGroupId) {
        return toResponse(requireAdGroup(organizationId, adGroupId));
    }

    @Transactional(readOnly = true)
    public List<AdGroupResponse> listAdGroups(UUID organizationId, UUID campaignId) {
        List<GoogleAdsAdGroup> list = campaignId != null
                ? adGroupRepository.findAllByOrganizationIdAndCampaignId(organizationId, campaignId)
                : adGroupRepository.findAllByOrganizationId(organizationId);
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional
    public AdGroupResponse updateAdGroup(UUID organizationId, UUID adGroupId, UpdateAdGroupRequest request) {
        GoogleAdsAdGroup adGroup = requireAdGroup(organizationId, adGroupId);
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);

        googleAdsService.updateAdGroup(
                organizationId,
                account.getCustomerId(),
                adGroup.getResourceName(),
                request.name(),
                request.cpcBidMicros(),
                request.status()
        );

        if (StringUtils.hasText(request.name())) {
            adGroup.setName(request.name().trim());
        }
        if (request.cpcBidMicros() != null) {
            adGroup.setCpcBidMicros(request.cpcBidMicros());
        }
        if (StringUtils.hasText(request.status())) {
            adGroup.setStatus(request.status());
        }

        return toResponse(adGroupRepository.save(adGroup));
    }

    @Transactional
    public AdGroupResponse updateStatus(UUID organizationId, UUID adGroupId, String status) {
        return updateAdGroup(organizationId, adGroupId, new UpdateAdGroupRequest(null, null, status));
    }

    @Transactional(readOnly = true)
    public GoogleAdsAdGroup requireAdGroup(UUID organizationId, UUID adGroupId) {
        return adGroupRepository.findByIdAndOrganizationId(adGroupId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Ad group not found: " + adGroupId));
    }

    private AdGroupResponse toResponse(GoogleAdsAdGroup adGroup) {
        return new AdGroupResponse(
                adGroup.getId(),
                adGroup.getOrganizationId(),
                adGroup.getCampaignId(),
                adGroup.getGoogleAdGroupId(),
                adGroup.getResourceName(),
                adGroup.getName(),
                adGroup.getAdGroupType(),
                adGroup.getCpcBidMicros(),
                adGroup.getStatus(),
                adGroup.getCreatedAt(),
                adGroup.getUpdatedAt()
        );
    }
}
