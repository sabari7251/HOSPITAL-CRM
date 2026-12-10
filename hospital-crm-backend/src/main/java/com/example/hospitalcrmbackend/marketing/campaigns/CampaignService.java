package com.example.hospitalcrmbackend.marketing.campaigns;

import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.CampaignResponse;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.CreateCampaignRequest;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.UpdateCampaignRequest;
import com.example.hospitalcrmbackend.marketing.campaigns.entity.MarketingCampaign;
import com.example.hospitalcrmbackend.marketing.campaigns.repository.MarketingCampaignRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsAccountService;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsBudgetService;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsService;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsCampaignBudget;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CampaignService {

    private final GoogleAdsAccountService accountService;
    private final GoogleAdsBudgetService budgetService;
    private final GoogleAdsService googleAdsService;
    private final MarketingCampaignRepository campaignRepository;
    private final CampaignValidator campaignValidator;

    @Transactional
    public CampaignResponse createCampaign(UUID organizationId, CreateCampaignRequest request) {
        campaignValidator.validateCreate(request);

        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        GoogleAdsCampaignBudget budget = budgetService.requireBudget(organizationId, request.budgetId());

        GoogleAdsService.CreatedResource created = googleAdsService.createCampaign(
                organizationId,
                account.getCustomerId(),
                request.name().trim(),
                request.advertisingChannelType(),
                budget.getResourceName(),
                request.biddingStrategyType(),
                request.targetCpaMicros(),
                request.targetRoas(),
                request.startDate(),
                request.endDate()
        );

        // Newly created campaigns are kept PAUSED by default
        MarketingCampaign entity = MarketingCampaign.builder()
                .organizationId(organizationId)
                .googleAdsAccountId(account.getId())
                .budgetId(budget.getId())
                .provider(MarketingProvider.GOOGLE)
                .googleCampaignId(created.id())
                .googleResourceName(created.resourceName())
                .name(request.name().trim())
                .advertisingChannelType(request.advertisingChannelType())
                .biddingStrategyType(request.biddingStrategyType())
                .targetCpaMicros(request.targetCpaMicros())
                .targetRoas(request.targetRoas())
                .status("PAUSED")
                .startDate(request.startDate())
                .endDate(request.endDate())
                .build();

        return toResponse(campaignRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public CampaignResponse getCampaign(UUID organizationId, UUID campaignId) {
        return toResponse(requireCampaign(organizationId, campaignId));
    }

    @Transactional(readOnly = true)
    public Page<CampaignResponse> listCampaigns(UUID organizationId,
                                                String status,
                                                String channelType,
                                                String search,
                                                Pageable pageable) {
        String normalizedStatus = StringUtils.hasText(status) ? status.trim().toUpperCase() : null;
        String normalizedChannel = StringUtils.hasText(channelType) ? channelType.trim().toUpperCase() : null;
        String searchPattern = StringUtils.hasText(search)
                ? "%" + search.trim().toLowerCase() + "%"
                : "%";

        return campaignRepository
                .findFiltered(organizationId, normalizedStatus, normalizedChannel, searchPattern, pageable)
                .map(this::toResponse);
    }

    @Transactional
    public List<CampaignResponse> syncFromGoogle(UUID organizationId) {
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        List<GoogleAdsService.RemoteCampaignInfo> remoteCampaigns =
                googleAdsService.listRemoteCampaigns(organizationId, account.getCustomerId());
        for (GoogleAdsService.RemoteCampaignInfo remote : remoteCampaigns) {
            MarketingCampaign entity = campaignRepository
                    .findByOrganizationIdAndGoogleCampaignId(organizationId, remote.id())
                    .orElseGet(() -> MarketingCampaign.builder()
                            .organizationId(organizationId)
                            .googleAdsAccountId(account.getId())
                            .provider(MarketingProvider.GOOGLE)
                            .googleCampaignId(remote.id())
                            .googleResourceName(remote.resourceName())
                            .build());
            entity.setName(remote.name());
            entity.setStatus(remote.status());
            entity.setAdvertisingChannelType(remote.channelType());
            entity.setBiddingStrategyType(remote.biddingStrategyType());
            campaignRepository.save(entity);
        }
        return campaignRepository
                .findFiltered(organizationId, null, null, "%", Pageable.unpaged())
                .map(this::toResponse)
                .getContent();
    }

    @Transactional
    public CampaignResponse updateCampaign(UUID organizationId, UUID campaignId, UpdateCampaignRequest request) {
        MarketingCampaign campaign = requireCampaign(organizationId, campaignId);
        campaignValidator.validateUpdate(request, campaign.getStartDate(), campaign.getEndDate());

        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        String budgetResourceName = null;
        if (request.budgetId() != null) {
            GoogleAdsCampaignBudget budget = budgetService.requireBudget(organizationId, request.budgetId());
            budgetResourceName = budget.getResourceName();
            campaign.setBudgetId(budget.getId());
        }

        googleAdsService.updateCampaign(
                organizationId,
                account.getCustomerId(),
                campaign.getGoogleResourceName(),
                request.name(),
                budgetResourceName,
                request.startDate(),
                request.endDate()
        );

        if (StringUtils.hasText(request.name())) {
            campaign.setName(request.name().trim());
        }
        if (request.startDate() != null) {
            campaign.setStartDate(request.startDate());
        }
        if (request.endDate() != null) {
            campaign.setEndDate(request.endDate());
        }

        return toResponse(campaignRepository.save(campaign));
    }

    @Transactional
    public CampaignResponse enableCampaign(UUID organizationId, UUID campaignId) {
        return changeStatus(organizationId, campaignId, "ENABLED");
    }

    @Transactional
    public CampaignResponse pauseCampaign(UUID organizationId, UUID campaignId) {
        return changeStatus(organizationId, campaignId, "PAUSED");
    }

    @Transactional
    public CampaignResponse removeCampaign(UUID organizationId, UUID campaignId) {
        MarketingCampaign campaign = requireCampaign(organizationId, campaignId);
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        googleAdsService.removeCampaign(organizationId, account.getCustomerId(), campaign.getGoogleResourceName());
        campaign.setStatus("REMOVED");
        return toResponse(campaignRepository.save(campaign));
    }

    @Transactional(readOnly = true)
    public MarketingCampaign requireCampaign(UUID organizationId, UUID campaignId) {
        return campaignRepository.findByIdAndOrganizationId(campaignId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found: " + campaignId));
    }

    private CampaignResponse changeStatus(UUID organizationId, UUID campaignId, String newStatus) {
        MarketingCampaign campaign = requireCampaign(organizationId, campaignId);
        if ("REMOVED".equals(campaign.getStatus())) {
            throw new IllegalArgumentException("Cannot change status of a removed campaign.");
        }
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        googleAdsService.updateCampaignStatus(organizationId, account.getCustomerId(), campaign.getGoogleResourceName(), newStatus);
        campaign.setStatus(newStatus);
        return toResponse(campaignRepository.save(campaign));
    }

    private CampaignResponse toResponse(MarketingCampaign campaign) {
        return new CampaignResponse(
                campaign.getId(),
                campaign.getOrganizationId(),
                campaign.getGoogleAdsAccountId(),
                campaign.getBudgetId(),
                campaign.getProvider().name(),
                campaign.getGoogleCampaignId(),
                campaign.getGoogleResourceName(),
                campaign.getName(),
                campaign.getAdvertisingChannelType(),
                campaign.getBiddingStrategyType(),
                campaign.getTargetCpaMicros(),
                campaign.getTargetRoas(),
                campaign.getStatus(),
                campaign.getStartDate(),
                campaign.getEndDate(),
                campaign.getCreatedAt(),
                campaign.getUpdatedAt()
        );
    }
}
