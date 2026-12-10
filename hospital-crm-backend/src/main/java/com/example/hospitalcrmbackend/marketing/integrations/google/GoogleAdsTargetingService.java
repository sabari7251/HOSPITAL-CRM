package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.campaigns.CampaignService;
import com.example.hospitalcrmbackend.marketing.campaigns.entity.MarketingCampaign;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AddKeywordsRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AddLocationCriteriaRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.KeywordResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.LocationCriterionResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAdGroup;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsKeyword;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsLocationCriterion;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsKeywordRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsLocationCriterionRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.validator.TargetingValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GoogleAdsTargetingService {

    private final GoogleAdsAccountService accountService;
    private final CampaignService campaignService;
    private final GoogleAdsAdGroupService adGroupService;
    private final GoogleAdsService googleAdsService;
    private final TargetingValidator targetingValidator;
    private final GoogleAdsLocationCriterionRepository locationRepository;
    private final GoogleAdsKeywordRepository keywordRepository;

    @Transactional
    public List<LocationCriterionResponse> addLocations(UUID organizationId,
                                                        UUID campaignId,
                                                        AddLocationCriteriaRequest request) {
        targetingValidator.validateLocations(request);
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        MarketingCampaign campaign = campaignService.requireCampaign(organizationId, campaignId);

        List<LocationCriterionResponse> responses = new ArrayList<>();
        for (AddLocationCriteriaRequest.LocationTargetItem item : request.locations()) {
            GoogleAdsService.CreatedResource created = googleAdsService.addLocationCriterion(
                    organizationId,
                    account.getCustomerId(),
                    campaign.getGoogleResourceName(),
                    item.geoTargetConstantId(),
                    item.negative()
            );

            GoogleAdsLocationCriterion entity = GoogleAdsLocationCriterion.builder()
                    .organizationId(organizationId)
                    .campaignId(campaign.getId())
                    .googleCriterionId(created.id())
                    .resourceName(created.resourceName())
                    .geoTargetConstant("geoTargetConstants/" + item.geoTargetConstantId())
                    .locationName(item.locationName())
                    .negative(item.negative())
                    .status("ENABLED")
                    .build();

            responses.add(toLocationResponse(locationRepository.save(entity)));
        }
        return responses;
    }

    @Transactional(readOnly = true)
    public List<LocationCriterionResponse> listLocations(UUID organizationId, UUID campaignId) {
        campaignService.requireCampaign(organizationId, campaignId);
        return locationRepository.findAllByOrganizationIdAndCampaignId(organizationId, campaignId)
                .stream()
                .map(this::toLocationResponse)
                .toList();
    }

    @Transactional
    public void removeLocation(UUID organizationId, UUID campaignId, UUID criterionId) {
        campaignService.requireCampaign(organizationId, campaignId);
        GoogleAdsLocationCriterion criterion = locationRepository.findByIdAndOrganizationId(criterionId, organizationId)
                .filter(c -> c.getCampaignId().equals(campaignId))
                .orElseThrow(() -> new ResourceNotFoundException("Location criterion not found: " + criterionId));

        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        googleAdsService.removeCampaignCriterion(organizationId, account.getCustomerId(), criterion.getResourceName());
        locationRepository.delete(criterion);
    }

    @Transactional
    public List<KeywordResponse> addKeywords(UUID organizationId,
                                             UUID adGroupId,
                                             AddKeywordsRequest request) {
        targetingValidator.validateKeywords(request);
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        GoogleAdsAdGroup adGroup = adGroupService.requireAdGroup(organizationId, adGroupId);

        List<KeywordResponse> responses = new ArrayList<>();
        for (AddKeywordsRequest.KeywordItem item : request.keywords()) {
            String keywordText = item.text().trim();
            GoogleAdsService.CreatedResource created = googleAdsService.addKeyword(
                    organizationId,
                    account.getCustomerId(),
                    adGroup.getResourceName(),
                    keywordText,
                    item.matchType(),
                    item.cpcBidMicros(),
                    item.negative()
            );

            GoogleAdsKeyword entity = GoogleAdsKeyword.builder()
                    .organizationId(organizationId)
                    .adGroupId(adGroup.getId())
                    .googleCriterionId(created.id())
                    .resourceName(created.resourceName())
                    .keywordText(keywordText)
                    .matchType(item.matchType())
                    .cpcBidMicros(item.cpcBidMicros())
                    .negative(item.negative())
                    .status("ENABLED")
                    .build();

            responses.add(toKeywordResponse(keywordRepository.save(entity)));
        }
        return responses;
    }

    @Transactional(readOnly = true)
    public List<KeywordResponse> listKeywords(UUID organizationId, UUID adGroupId) {
        adGroupService.requireAdGroup(organizationId, adGroupId);
        return keywordRepository.findAllByOrganizationIdAndAdGroupId(organizationId, adGroupId)
                .stream()
                .map(this::toKeywordResponse)
                .toList();
    }

    @Transactional
    public void removeKeyword(UUID organizationId, UUID adGroupId, UUID keywordId) {
        adGroupService.requireAdGroup(organizationId, adGroupId);
        GoogleAdsKeyword keyword = keywordRepository.findByIdAndOrganizationId(keywordId, organizationId)
                .filter(k -> k.getAdGroupId().equals(adGroupId))
                .orElseThrow(() -> new ResourceNotFoundException("Keyword not found: " + keywordId));

        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        googleAdsService.removeAdGroupCriterion(organizationId, account.getCustomerId(), keyword.getResourceName());
        keywordRepository.delete(keyword);
    }

    private LocationCriterionResponse toLocationResponse(GoogleAdsLocationCriterion criterion) {
        return new LocationCriterionResponse(
                criterion.getId(),
                criterion.getOrganizationId(),
                criterion.getCampaignId(),
                criterion.getGoogleCriterionId(),
                criterion.getResourceName(),
                criterion.getGeoTargetConstant(),
                criterion.getLocationName(),
                criterion.isNegative(),
                criterion.getStatus(),
                criterion.getCreatedAt()
        );
    }

    private KeywordResponse toKeywordResponse(GoogleAdsKeyword keyword) {
        return new KeywordResponse(
                keyword.getId(),
                keyword.getOrganizationId(),
                keyword.getAdGroupId(),
                keyword.getGoogleCriterionId(),
                keyword.getResourceName(),
                keyword.getKeywordText(),
                keyword.getMatchType(),
                keyword.getCpcBidMicros(),
                keyword.isNegative(),
                keyword.getStatus(),
                keyword.getCreatedAt()
        );
    }
}
