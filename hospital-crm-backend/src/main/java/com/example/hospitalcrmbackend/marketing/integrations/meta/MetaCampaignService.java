package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaAdSetRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaCampaignRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaCampaignDetailResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaCampaignWizardResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAd;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAdSet;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaCampaign;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaSelectedAccount;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaAdRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaAdSetRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaCampaignRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaSelectedAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Currency;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MetaCampaignService {
    private final MetaIntegrationService integrationService;
    private final MetaSelectedAccountRepository selectedAccountRepository;
    private final MetaCampaignRepository campaignRepository;
    private final MetaAdSetRepository adSetRepository;
    private final MetaAdRepository adRepository;
    private final MetaProperties properties;
    private final ObjectMapper objectMapper;
    private final RestClient.Builder restClientBuilder;

    public MetaCampaignWizardResponse create(UUID organizationId, CreateMetaCampaignRequest request) {
        boolean isLeadAd = StringUtils.hasText(request.leadFormId());
        if (!isLeadAd && !StringUtils.hasText(request.linkUrl())) {
            throw error(HttpStatus.BAD_REQUEST, "META_LINK_URL_REQUIRED",
                    "linkUrl is required when leadFormId is not provided.");
        }
        if (!StringUtils.hasText(request.imageHash()) && !StringUtils.hasText(request.imageUrl())) {
            throw error(HttpStatus.BAD_REQUEST, "META_IMAGE_REQUIRED",
                    "Either imageUrl or imageHash must be provided.");
        }

        MetaSelectedAccount selected = selectedAccountRepository.findByOrganizationId(organizationId)
                .orElseThrow(() -> error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_NOT_SELECTED",
                        "Select a Meta ad account and Page in integration settings first."));
        if (!StringUtils.hasText(selected.getPageId())) {
            throw error(HttpStatus.PRECONDITION_FAILED, "META_PAGE_NOT_SELECTED",
                    "Select a Facebook Page in integration settings before creating an ad.");
        }
        String token = integrationService.access(organizationId);
        String accountPath = normalizeAdAccountId(selected.getAdAccountId());

        String specialCategoriesJson = request.specialAdCategories() == null || request.specialAdCategories().isEmpty()
                ? "[]"
                : writeJson(request.specialAdCategories());

        JsonNode campaignResult = post(accountPath + "/campaigns", token, Map.of(
                "name", request.campaignName().trim(),
                "objective", request.objective().trim(),
                "status", "PAUSED",
                "special_ad_categories", specialCategoriesJson,
                "is_adset_budget_sharing_enabled", Boolean.toString(Boolean.TRUE.equals(request.adsetBudgetSharingEnabled()))
        ));
        String externalCampaignId = requiredId(campaignResult, "campaign");
        MetaCampaign campaign = campaignRepository.save(new MetaCampaign(
                organizationId, selected.getId(), externalCampaignId,
                request.campaignName().trim(), request.objective().trim(), "PAUSED"));

        if (!StringUtils.hasText(selected.getCurrencyCode())) {
            throw error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_CURRENCY_UNKNOWN",
                    "Refresh account selection so its currency is available before creating a campaign.");
        }
        int currencyScale;
        try {
            currencyScale = Currency.getInstance(selected.getCurrencyCode()).getDefaultFractionDigits();
        } catch (IllegalArgumentException ex) {
            throw error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_CURRENCY_INVALID",
                    "The selected Meta account returned an unsupported currency code.");
        }
        if (currencyScale < 0) {
            throw error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_CURRENCY_INVALID",
                    "The selected Meta account returned an unsupported currency code.");
        }
        long dailyBudget;
        try {
            dailyBudget = request.dailyBudget().setScale(currencyScale, RoundingMode.UNNECESSARY)
                    .movePointRight(currencyScale).longValueExact();
        } catch (ArithmeticException ex) {
            throw error(HttpStatus.BAD_REQUEST, "META_BUDGET_PRECISION_INVALID",
                    "Daily budget has more decimal places than the selected account currency allows.");
        }

        String targetingJson = writeJson(request.targeting());
        Map<String, String> adSetParams = new LinkedHashMap<>();
        adSetParams.put("campaign_id", externalCampaignId);
        adSetParams.put("name", request.adSetName().trim());
        adSetParams.put("daily_budget", Long.toString(dailyBudget));
        adSetParams.put("billing_event", "IMPRESSIONS");
        adSetParams.put("optimization_goal", request.optimizationGoal().trim());
        String bidStrategy = StringUtils.hasText(request.bidStrategy())
                ? request.bidStrategy().trim()
                : "LOWEST_COST_WITHOUT_CAP";
        adSetParams.put("bid_strategy", bidStrategy);
        if (request.bidAmount() != null) {
            long bidAmountMinor = request.bidAmount().setScale(currencyScale, RoundingMode.UNNECESSARY)
                    .movePointRight(currencyScale).longValueExact();
            adSetParams.put("bid_amount", Long.toString(bidAmountMinor));
        }
        adSetParams.put("targeting", targetingJson);
        adSetParams.put("status", "PAUSED");
        if (isLeadAd) {
            adSetParams.put("destination_type", "ON_AD");
            adSetParams.put("promoted_object", writeJson(Map.of("page_id", selected.getPageId())));
        }
        if (request.startTime() != null) {
            adSetParams.put("start_time", request.startTime().toString());
        }
        if (request.endTime() != null) {
            adSetParams.put("end_time", request.endTime().toString());
        }

        JsonNode adSetResult = post(accountPath + "/adsets", token, adSetParams);
        String externalAdSetId = requiredId(adSetResult, "ad set");
        MetaAdSet adSet = adSetRepository.save(new MetaAdSet(
                organizationId, campaign.getId(), externalAdSetId,
                request.adSetName().trim(), "PAUSED", "DAILY", dailyBudget, targetingJson,
                request.startTime(), request.endTime()));

        Map<String, Object> linkData = new LinkedHashMap<>();
        linkData.put("message", request.primaryText().trim());
        if (StringUtils.hasText(request.imageHash())) {
            linkData.put("image_hash", request.imageHash().trim());
        } else {
            linkData.put("picture", request.imageUrl().trim());
        }
        linkData.put("name", request.headline().trim());
        if (isLeadAd) {
            linkData.put("link", StringUtils.hasText(request.linkUrl()) ? request.linkUrl().trim() : "https://fb.me/");
            linkData.put("call_to_action", Map.of(
                    "type", request.callToActionType().trim(),
                    "value", Map.of("lead_gen_form_id", request.leadFormId().trim())
            ));
        } else {
            linkData.put("link", request.linkUrl().trim());
            linkData.put("call_to_action", Map.of(
                    "type", request.callToActionType().trim(),
                    "value", Map.of("link", request.linkUrl().trim())
            ));
        }

        String creativeSpec = writeJson(Map.of(
                "page_id", selected.getPageId(),
                "link_data", linkData
        ));
        JsonNode creativeResult = post(accountPath + "/adcreatives", token, Map.of(
                "name", request.adName().trim(),
                "object_story_spec", creativeSpec));
        String creativeId = requiredId(creativeResult, "creative");
        JsonNode adResult = post(accountPath + "/ads", token, Map.of(
                "name", request.adName().trim(),
                "adset_id", externalAdSetId,
                "creative", writeJson(Map.of("creative_id", creativeId)),
                "status", "PAUSED"));
        String externalAdId = requiredId(adResult, "ad");
        MetaAd ad = adRepository.save(new MetaAd(
                organizationId, adSet.getId(), externalAdId, creativeId,
                request.adName().trim(), "PAUSED", creativeSpec));
        return new MetaCampaignWizardResponse(
                campaign.getId(), externalCampaignId,
                adSet.getId(), externalAdSetId,
                ad.getId(), externalAdId, "PAUSED");
    }

    public List<MetaCampaign> list(UUID organizationId) {
        return campaignRepository.findAllByOrganizationIdOrderByCreatedAtDesc(organizationId);
    }

    public Map<String, String> uploadAdImage(UUID organizationId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw error(HttpStatus.BAD_REQUEST, "META_IMAGE_EMPTY", "Image file is required.");
        }
        MetaSelectedAccount selected = selectedAccountRepository.findByOrganizationId(organizationId)
                .orElseThrow(() -> error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_NOT_SELECTED",
                        "Select a Meta Ad Account before uploading images."));
        String accessToken = integrationService.access(organizationId);
        String accountPath = normalizeAdAccountId(selected.getAdAccountId());
        String url = UriComponentsBuilder.fromUriString(properties.getGraphBaseUrl() + "/" + version() + "/" + accountPath + "/adimages")
                .build().toUriString();
        String filename = StringUtils.hasText(file.getOriginalFilename()) ? file.getOriginalFilename() : "ad-image.png";
        try {
            byte[] bytes = file.getBytes();
            ByteArrayResource resource = new ByteArrayResource(bytes) {
                @Override
                public String getFilename() {
                    return filename;
                }
            };
            MultiValueMap<String, Object> multipart = new LinkedMultiValueMap<>();
            multipart.add("access_token", accessToken);
            multipart.add("filename", resource);
            String raw = restClientBuilder.build().post().uri(url)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(multipart)
                    .retrieve()
                    .body(String.class);
            JsonNode body = StringUtils.hasText(raw) ? objectMapper.readTree(raw) : null;
            JsonNode imagesNode = body == null ? null : body.path("images");
            if (imagesNode != null && imagesNode.isObject() && imagesNode.size() > 0) {
                JsonNode first = imagesNode.iterator().next();
                String hash = first.path("hash").asText(null);
                String imgUrl = first.path("url").asText("");
                if (StringUtils.hasText(hash)) {
                    return Map.of("hash", hash, "url", imgUrl);
                }
            }
            throw error(HttpStatus.BAD_GATEWAY, "META_IMAGE_UPLOAD_FAILED",
                    "Meta did not return an image hash: " + raw);
        } catch (RestClientResponseException ex) {
            throw error(HttpStatus.BAD_GATEWAY, "META_IMAGE_UPLOAD_ERROR",
                    "Meta rejected image upload (HTTP " + ex.getStatusCode().value() + "): " + ex.getResponseBodyAsString());
        } catch (GoogleAdsIntegrationException ex) {
            throw ex;
        } catch (Exception ex) {
            throw error(HttpStatus.INTERNAL_SERVER_ERROR, "META_IMAGE_READ_ERROR",
                    "Failed to upload image to Meta: " + ex.getMessage());
        }
    }

    public MetaAdSet createAdSet(UUID organizationId, UUID campaignId, CreateMetaAdSetRequest request) {
        MetaCampaign campaign = campaignRepository.findByIdAndOrganizationId(campaignId, organizationId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "META_CAMPAIGN_NOT_FOUND", "Campaign not found."));
        MetaSelectedAccount selected = selectedAccountRepository.findByOrganizationId(organizationId)
                .orElseThrow(() -> error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_NOT_SELECTED",
                        "Select a Meta Ad Account first."));
        String token = integrationService.access(organizationId);
        String accountPath = normalizeAdAccountId(selected.getAdAccountId());
        String currencyCode = StringUtils.hasText(selected.getCurrencyCode()) ? selected.getCurrencyCode() : "USD";
        int currencyScale = Currency.getInstance(currencyCode).getDefaultFractionDigits();
        long dailyBudget;
        try {
            dailyBudget = request.dailyBudget().setScale(currencyScale, RoundingMode.UNNECESSARY)
                    .movePointRight(currencyScale).longValueExact();
        } catch (ArithmeticException ex) {
            throw error(HttpStatus.BAD_REQUEST, "META_BUDGET_PRECISION_INVALID",
                    "Daily budget has more decimal places than the selected account currency allows.");
        }
        String targetingJson = writeJson(request.targeting());
        Map<String, String> adSetParams = new LinkedHashMap<>();
        adSetParams.put("campaign_id", campaign.getExternalCampaignId());
        adSetParams.put("name", request.adSetName().trim());
        adSetParams.put("daily_budget", Long.toString(dailyBudget));
        adSetParams.put("billing_event", "IMPRESSIONS");
        adSetParams.put("optimization_goal", request.optimizationGoal().trim());
        adSetParams.put("bid_strategy", "LOWEST_COST_WITHOUT_CAP");
        adSetParams.put("targeting", targetingJson);
        adSetParams.put("status", "PAUSED");
        if ("OUTCOME_LEADS".equalsIgnoreCase(campaign.getObjective()) && StringUtils.hasText(selected.getPageId())) {
            adSetParams.put("destination_type", "ON_AD");
            adSetParams.put("promoted_object", writeJson(Map.of("page_id", selected.getPageId())));
        }
        JsonNode adSetResult = post(accountPath + "/adsets", token, adSetParams);
        String externalAdSetId = requiredId(adSetResult, "ad set");
        return adSetRepository.save(new MetaAdSet(
                organizationId, campaign.getId(), externalAdSetId,
                request.adSetName().trim(), "PAUSED", "DAILY", dailyBudget, targetingJson, null, null));
    }

    public MetaAd createAd(UUID organizationId, UUID adSetId, CreateMetaAdRequest request) {
        boolean isLeadAd = StringUtils.hasText(request.leadFormId());
        if (!isLeadAd && !StringUtils.hasText(request.linkUrl())) {
            throw error(HttpStatus.BAD_REQUEST, "META_LINK_URL_REQUIRED",
                    "linkUrl is required when leadFormId is not provided.");
        }
        if (!StringUtils.hasText(request.imageHash()) && !StringUtils.hasText(request.imageUrl())) {
            throw error(HttpStatus.BAD_REQUEST, "META_IMAGE_REQUIRED",
                    "Either imageUrl or imageHash must be provided.");
        }
        MetaAdSet adSet = adSetRepository.findByIdAndOrganizationId(adSetId, organizationId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "META_AD_SET_NOT_FOUND", "Ad Set not found."));
        MetaSelectedAccount selected = selectedAccountRepository.findByOrganizationId(organizationId)
                .orElseThrow(() -> error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_NOT_SELECTED",
                        "Select a Meta Ad Account first."));
        if (!StringUtils.hasText(selected.getPageId())) {
            throw error(HttpStatus.PRECONDITION_FAILED, "META_PAGE_NOT_SELECTED",
                    "Select a Facebook Page in integration settings first.");
        }
        String token = integrationService.access(organizationId);
        String accountPath = normalizeAdAccountId(selected.getAdAccountId());

        Map<String, Object> linkData = new LinkedHashMap<>();
        linkData.put("message", request.primaryText().trim());
        if (StringUtils.hasText(request.imageHash())) {
            linkData.put("image_hash", request.imageHash().trim());
        } else {
            linkData.put("picture", request.imageUrl().trim());
        }
        linkData.put("name", request.headline().trim());
        if (isLeadAd) {
            linkData.put("link", StringUtils.hasText(request.linkUrl()) ? request.linkUrl().trim() : "https://fb.me/");
            linkData.put("call_to_action", Map.of(
                    "type", request.callToActionType().trim(),
                    "value", Map.of("lead_gen_form_id", request.leadFormId().trim())));
        } else {
            linkData.put("link", request.linkUrl().trim());
            linkData.put("call_to_action", Map.of(
                    "type", request.callToActionType().trim(),
                    "value", Map.of("link", request.linkUrl().trim())));
        }
        String creativeSpec = writeJson(Map.of("page_id", selected.getPageId(), "link_data", linkData));
        JsonNode creativeResult = post(accountPath + "/adcreatives", token, Map.of(
                "name", request.adName().trim() + " Creative",
                "object_story_spec", creativeSpec));
        String creativeId = requiredId(creativeResult, "ad creative");
        JsonNode adResult = post(accountPath + "/ads", token, Map.of(
                "name", request.adName().trim(),
                "adset_id", adSet.getExternalAdSetId(),
                "creative", writeJson(Map.of("creative_id", creativeId)),
                "status", "PAUSED"));
        String externalAdId = requiredId(adResult, "ad");
        return adRepository.save(new MetaAd(
                organizationId, adSet.getId(), externalAdId, creativeId,
                request.adName().trim(), "PAUSED", creativeSpec));
    }

    public List<MetaCampaign> syncFromMeta(UUID organizationId) {
        MetaSelectedAccount selected = selectedAccountRepository.findByOrganizationId(organizationId)
                .orElseThrow(() -> error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_NOT_SELECTED",
                        "Select a Meta Ad Account before syncing campaigns."));
        String accessToken = integrationService.access(organizationId);
        String accountPath = normalizeAdAccountId(selected.getAdAccountId());
        String url = UriComponentsBuilder.fromUriString(properties.getGraphBaseUrl())
                .pathSegment(properties.getGraphApiVersion(), accountPath, "campaigns")
                .queryParam("fields", "id,name,objective,status")
                .queryParam("limit", 100)
                .queryParam("access_token", accessToken)
                .toUriString();

        String raw = restClientBuilder.build().get().uri(url).retrieve().body(String.class);
        JsonNode body = StringUtils.hasText(raw) ? objectMapper.readTree(raw) : null;
        JsonNode data = body == null ? null : body.path("data");
        if (data != null && data.isArray()) {
            for (JsonNode item : data) {
                String metaId = item.path("id").asText(null);
                if (!StringUtils.hasText(metaId)) continue;
                String name = item.path("name").asText("Untitled Meta Campaign");
                String objective = item.path("objective").asText("OUTCOME_LEADS");
                String status = item.path("status").asText("PAUSED");
                MetaCampaign entity = campaignRepository
                        .findByOrganizationIdAndExternalCampaignId(organizationId, metaId)
                        .orElseGet(() -> new MetaCampaign(
                                organizationId, selected.getId(), metaId, name, objective, status));
                entity.setStatus(status);
                campaignRepository.save(entity);
            }
        }
        return campaignRepository.findAllByOrganizationIdOrderByCreatedAtDesc(organizationId);
    }

    public MetaCampaignDetailResponse getDetail(UUID organizationId, UUID campaignId) {
        MetaCampaign campaign = campaignRepository.findByIdAndOrganizationId(campaignId, organizationId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "META_CAMPAIGN_NOT_FOUND", "Campaign not found."));
        List<MetaAdSet> adSets = adSetRepository.findAllByOrganizationIdAndCampaignId(organizationId, campaignId);
        List<MetaAd> ads = new ArrayList<>();
        for (MetaAdSet adSet : adSets) {
            ads.addAll(adRepository.findAllByOrganizationIdAndAdSetId(organizationId, adSet.getId()));
        }
        return new MetaCampaignDetailResponse(campaign, adSets, ads);
    }

    public MetaCampaign changeStatus(UUID organizationId, UUID campaignId, String status) {
        MetaCampaign campaign = campaignRepository.findByIdAndOrganizationId(campaignId, organizationId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "META_CAMPAIGN_NOT_FOUND", "Campaign not found."));
        validateStatus(status);
        post(campaign.getExternalCampaignId(), integrationService.access(organizationId), Map.of("status", status));
        campaign.setStatus(status);
        return campaignRepository.save(campaign);
    }

    public MetaAdSet changeAdSetStatus(UUID organizationId, UUID adSetId, String status) {
        MetaAdSet adSet = adSetRepository.findByIdAndOrganizationId(adSetId, organizationId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "META_ADSET_NOT_FOUND", "Ad set not found."));
        validateStatus(status);
        post(adSet.getExternalAdSetId(), integrationService.access(organizationId), Map.of("status", status));
        adSet.setStatus(status);
        return adSetRepository.save(adSet);
    }

    public MetaAd changeAdStatus(UUID organizationId, UUID adId, String status) {
        MetaAd ad = adRepository.findByIdAndOrganizationId(adId, organizationId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "META_AD_NOT_FOUND", "Ad not found."));
        validateStatus(status);
        post(ad.getExternalAdId(), integrationService.access(organizationId), Map.of("status", status));
        ad.setStatus(status);
        return adRepository.save(ad);
    }

    private void validateStatus(String status) {
        if (!List.of("PAUSED", "ACTIVE").contains(status)) {
            throw error(HttpStatus.BAD_REQUEST, "META_INVALID_STATUS", "Status must be PAUSED or ACTIVE.");
        }
    }

    private String normalizeAdAccountId(String adAccountId) {
        return adAccountId.startsWith("act_") ? adAccountId : "act_" + adAccountId;
    }

    private JsonNode post(String path, String token, Map<String, String> values) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        values.forEach(form::add);
        form.add("access_token", token);
        String url = UriComponentsBuilder.fromUriString(properties.getGraphBaseUrl() + "/" + version() + "/" + path).build().toUriString();
        try {
            String raw = restClientBuilder.build().post().uri(url)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(String.class);
            if (!StringUtils.hasText(raw)) {
                throw error(HttpStatus.BAD_GATEWAY, "META_EMPTY_RESPONSE",
                        "Meta returned an empty response while creating an advertising resource.");
            }
            return objectMapper.readTree(raw);
        } catch (RestClientResponseException ex) {
            throw error(HttpStatus.BAD_GATEWAY, "META_CAMPAIGN_API_ERROR",
                    "Meta rejected campaign creation (HTTP " + ex.getStatusCode().value() + "): " + ex.getResponseBodyAsString());
        }
    }

    private String version() {
        String v = properties.getGraphApiVersion();
        if (!StringUtils.hasText(v)) {
            throw error(HttpStatus.INTERNAL_SERVER_ERROR, "META_VERSION_MISSING", "META_GRAPH_API_VERSION is not configured.");
        }
        return v.startsWith("v") ? v : "v" + v;
    }

    private String requiredId(JsonNode result, String resource) {
        String id = result.path("id").asText(null);
        if (!StringUtils.hasText(id)) {
            throw error(HttpStatus.BAD_GATEWAY, "META_RESOURCE_ID_MISSING",
                    "Meta response did not include an ID for the created " + resource + ".");
        }
        return id;
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Unable to encode Meta campaign data.", ex);
        }
    }

    private GoogleAdsIntegrationException error(HttpStatus status, String code, String message) {
        return new GoogleAdsIntegrationException(status, code, message);
    }
}
