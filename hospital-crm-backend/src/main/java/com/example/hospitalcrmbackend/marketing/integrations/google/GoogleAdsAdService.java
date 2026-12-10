package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AdvertisementResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateResponsiveDisplayAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateResponsiveSearchAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.ImageAssetResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAdGroup;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAdvertisement;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAdvertisementRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.validator.ResponsiveSearchAdValidator;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GoogleAdsAdService {

    private static final ObjectMapper JSON = JsonMapper.builder().build();
    private static final TypeReference<List<String>> STRING_LIST_TYPE = new TypeReference<>() {};

    private final GoogleAdsAccountService accountService;
    private final GoogleAdsAdGroupService adGroupService;
    private final GoogleAdsService googleAdsService;
    private final ResponsiveSearchAdValidator adValidator;
    private final GoogleAdsAdvertisementRepository advertisementRepository;

    @Transactional
    public AdvertisementResponse createResponsiveSearchAd(UUID organizationId,
                                                          UUID adGroupId,
                                                          CreateResponsiveSearchAdRequest request) {
        adValidator.validate(request);
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        GoogleAdsAdGroup adGroup = adGroupService.requireAdGroup(organizationId, adGroupId);

        List<String> headlines = request.headlines().stream().map(String::trim).toList();
        List<String> descriptions = request.descriptions().stream().map(String::trim).toList();
        List<String> finalUrls = request.finalUrls().stream().map(String::trim).toList();
        String status = StringUtils.hasText(request.status()) ? request.status() : "PAUSED";

        GoogleAdsService.CreatedResource created = googleAdsService.createResponsiveSearchAd(
                organizationId,
                account.getCustomerId(),
                adGroup.getResourceName(),
                headlines,
                descriptions,
                finalUrls,
                request.path1(),
                request.path2(),
                status
        );

        GoogleAdsAdvertisement entity = GoogleAdsAdvertisement.builder()
                .organizationId(organizationId)
                .adGroupId(adGroup.getId())
                .googleAdId(created.id())
                .resourceName(created.resourceName())
                .adType("RESPONSIVE_SEARCH_AD")
                .headlinesJson(writeJson(headlines))
                .descriptionsJson(writeJson(descriptions))
                .finalUrlsJson(writeJson(finalUrls))
                .path1(request.path1())
                .path2(request.path2())
                .status(status)
                .approvalStatus("UNKNOWN")
                .build();

        return toResponse(advertisementRepository.save(entity));
    }

    @Transactional
    public ImageAssetResponse uploadImageAsset(UUID organizationId, String name, byte[] bytes) {
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        String assetName = StringUtils.hasText(name) ? name.trim() : "ad-image-" + UUID.randomUUID();
        GoogleAdsService.CreatedResource created = googleAdsService.uploadImageAsset(
                organizationId, account.getCustomerId(), assetName, bytes);
        return new ImageAssetResponse(created.id(), created.resourceName(), assetName);
    }

    @Transactional
    public AdvertisementResponse createResponsiveDisplayAd(UUID organizationId,
                                                            UUID adGroupId,
                                                            CreateResponsiveDisplayAdRequest request) {
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        GoogleAdsAdGroup adGroup = adGroupService.requireAdGroup(organizationId, adGroupId);

        List<String> headlines = request.headlines().stream().map(String::trim).toList();
        List<String> descriptions = request.descriptions().stream().map(String::trim).toList();
        List<String> finalUrls = request.finalUrls().stream().map(String::trim).toList();
        String status = StringUtils.hasText(request.status()) ? request.status() : "PAUSED";

        GoogleAdsService.CreatedResource created = googleAdsService.createResponsiveDisplayAd(
                organizationId,
                account.getCustomerId(),
                adGroup.getResourceName(),
                headlines,
                request.longHeadline().trim(),
                descriptions,
                request.businessName().trim(),
                finalUrls,
                request.imageAssetResourceName().trim(),
                status
        );

        GoogleAdsAdvertisement entity = GoogleAdsAdvertisement.builder()
                .organizationId(organizationId)
                .adGroupId(adGroup.getId())
                .googleAdId(created.id())
                .resourceName(created.resourceName())
                .adType("RESPONSIVE_DISPLAY_AD")
                .headlinesJson(writeJson(headlines))
                .descriptionsJson(writeJson(descriptions))
                .finalUrlsJson(writeJson(finalUrls))
                .status(status)
                .approvalStatus("UNKNOWN")
                .build();

        return toResponse(advertisementRepository.save(entity));
    }

    @Transactional
    public AdvertisementResponse getAdvertisement(UUID organizationId, UUID adId, boolean syncApproval) {
        GoogleAdsAdvertisement ad = advertisementRepository.findByIdAndOrganizationId(adId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Advertisement not found: " + adId));

        if (syncApproval) {
            GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
            GoogleAdsService.AdApprovalDetails approval = googleAdsService.getAdApprovalStatus(
                    organizationId, account.getCustomerId(), ad.getResourceName());
            if (approval != null) {
                if (StringUtils.hasText(approval.status())) {
                    ad.setStatus(approval.status());
                }
                if (StringUtils.hasText(approval.approvalStatus())) {
                    ad.setApprovalStatus(approval.approvalStatus());
                }
                ad = advertisementRepository.save(ad);
            }
        }
        return toResponse(ad);
    }

    @Transactional(readOnly = true)
    public List<AdvertisementResponse> listByAdGroup(UUID organizationId, UUID adGroupId) {
        adGroupService.requireAdGroup(organizationId, adGroupId);
        return advertisementRepository.findAllByOrganizationIdAndAdGroupId(organizationId, adGroupId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdvertisementResponse> listAll(UUID organizationId) {
        return advertisementRepository.findAll()
                .stream()
                .filter(ad -> organizationId.equals(ad.getOrganizationId()))
                .map(this::toResponse)
                .toList();
    }

    private String writeJson(List<String> values) {
        try {
            return JSON.writeValueAsString(values);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to serialize ad assets.", ex);
        }
    }

    private List<String> readJson(String json) {
        try {
            return JSON.readValue(json, STRING_LIST_TYPE);
        } catch (Exception ex) {
            return List.of();
        }
    }

    private AdvertisementResponse toResponse(GoogleAdsAdvertisement ad) {
        return new AdvertisementResponse(
                ad.getId(),
                ad.getOrganizationId(),
                ad.getAdGroupId(),
                ad.getGoogleAdId(),
                ad.getResourceName(),
                ad.getAdType(),
                readJson(ad.getHeadlinesJson()),
                readJson(ad.getDescriptionsJson()),
                readJson(ad.getFinalUrlsJson()),
                ad.getPath1(),
                ad.getPath2(),
                ad.getStatus(),
                ad.getApprovalStatus(),
                ad.getCreatedAt(),
                ad.getUpdatedAt()
        );
    }
}
