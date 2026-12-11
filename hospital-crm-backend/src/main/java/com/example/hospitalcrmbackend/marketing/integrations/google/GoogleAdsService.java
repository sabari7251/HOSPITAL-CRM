package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.marketing.integrations.google.config.GoogleAdsClientFactory;
import com.google.ads.googleads.lib.GoogleAdsClient;
import com.google.ads.googleads.lib.utils.FieldMasks;
import com.google.ads.googleads.v26.common.AdImageAsset;
import com.google.ads.googleads.v26.common.AdTextAsset;
import com.google.ads.googleads.v26.common.ImageAsset;
import com.google.ads.googleads.v26.common.KeywordInfo;
import com.google.ads.googleads.v26.common.LeadFormAsset;
import com.google.ads.googleads.v26.common.LeadFormCustomQuestionField;
import com.google.ads.googleads.v26.common.LeadFormDeliveryMethod;
import com.google.ads.googleads.v26.common.LeadFormField;
import com.google.ads.googleads.v26.common.LeadFormSingleChoiceAnswers;
import com.google.ads.googleads.v26.common.WebhookDelivery;
import com.google.ads.googleads.v26.common.LocationInfo;
import com.google.ads.googleads.v26.common.ManualCpc;
import com.google.ads.googleads.v26.common.MaximizeConversions;
import com.google.ads.googleads.v26.common.ResponsiveDisplayAdInfo;
import com.google.ads.googleads.v26.common.ResponsiveSearchAdInfo;
import com.google.ads.googleads.v26.common.TargetCpa;
import com.google.ads.googleads.v26.common.TargetRoas;
import com.google.ads.googleads.v26.enums.AdGroupAdStatusEnum.AdGroupAdStatus;
import com.google.ads.googleads.v26.enums.AdGroupStatusEnum.AdGroupStatus;
import com.google.ads.googleads.v26.enums.AdGroupTypeEnum.AdGroupType;
import com.google.ads.googleads.v26.enums.AdvertisingChannelTypeEnum.AdvertisingChannelType;
import com.google.ads.googleads.v26.enums.AssetTypeEnum.AssetType;
import com.google.ads.googleads.v26.enums.BudgetDeliveryMethodEnum.BudgetDeliveryMethod;
import com.google.ads.googleads.v26.enums.CampaignStatusEnum.CampaignStatus;
import com.google.ads.googleads.v26.enums.EuPoliticalAdvertisingStatusEnum.EuPoliticalAdvertisingStatus;
import com.google.ads.googleads.v26.enums.KeywordMatchTypeEnum.KeywordMatchType;
import com.google.ads.googleads.v26.enums.LeadFormCallToActionTypeEnum.LeadFormCallToActionType;
import com.google.ads.googleads.v26.enums.LeadFormFieldUserInputTypeEnum.LeadFormFieldUserInputType;
import com.google.protobuf.ByteString;
import com.google.ads.googleads.v26.errors.GoogleAdsError;
import com.google.ads.googleads.v26.errors.GoogleAdsException;
import com.google.ads.googleads.v26.resources.Ad;
import com.google.ads.googleads.v26.resources.AdGroup;
import com.google.ads.googleads.v26.resources.AdGroupAd;
import com.google.ads.googleads.v26.resources.AdGroupCriterion;
import com.google.ads.googleads.v26.resources.Campaign;
import com.google.ads.googleads.v26.resources.CampaignBudget;
import com.google.ads.googleads.v26.resources.CampaignCriterion;
import com.google.ads.googleads.v26.resources.Asset;
import com.google.ads.googleads.v26.resources.Customer;
import com.google.ads.googleads.v26.services.AdGroupAdOperation;
import com.google.ads.googleads.v26.services.AdGroupAdServiceClient;
import com.google.ads.googleads.v26.services.AdGroupCriterionOperation;
import com.google.ads.googleads.v26.services.AdGroupCriterionServiceClient;
import com.google.ads.googleads.v26.services.AdGroupOperation;
import com.google.ads.googleads.v26.services.AdGroupServiceClient;
import com.google.ads.googleads.v26.services.CampaignBudgetOperation;
import com.google.ads.googleads.v26.services.CampaignBudgetServiceClient;
import com.google.ads.googleads.v26.services.CampaignCriterionOperation;
import com.google.ads.googleads.v26.services.CampaignCriterionServiceClient;
import com.google.ads.googleads.v26.services.CampaignAssetOperation;
import com.google.ads.googleads.v26.services.CampaignAssetServiceClient;
import com.google.ads.googleads.v26.services.AssetOperation;
import com.google.ads.googleads.v26.services.AssetServiceClient;
import com.google.ads.googleads.v26.services.CampaignOperation;
import com.google.ads.googleads.v26.services.CampaignServiceClient;
import com.google.ads.googleads.v26.services.CustomerServiceClient;
import com.google.ads.googleads.v26.services.GoogleAdsRow;
import com.google.ads.googleads.v26.services.GoogleAdsServiceClient;
import com.google.ads.googleads.v26.services.ListAccessibleCustomersRequest;
import com.google.ads.googleads.v26.services.ListAccessibleCustomersResponse;
import com.google.ads.googleads.v26.services.MutateAdGroupAdsResponse;
import com.google.ads.googleads.v26.services.MutateAdGroupCriteriaResponse;
import com.google.ads.googleads.v26.services.MutateAdGroupsResponse;
import com.google.ads.googleads.v26.services.MutateCampaignBudgetsResponse;
import com.google.ads.googleads.v26.services.MutateCampaignCriteriaResponse;
import com.google.ads.googleads.v26.services.MutateCampaignsResponse;
import com.google.ads.googleads.v26.services.SearchGoogleAdsRequest;
import com.google.ads.googleads.v26.utils.ResourceNames;
import com.google.api.gax.rpc.ApiException;
import com.google.api.gax.rpc.StatusCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.time.LocalDate;

/**
 * Isolates all direct Google Ads API v26 gRPC/client calls from CRM business logic
 * and translates SDK exceptions into structured {@link GoogleAdsIntegrationException}s.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GoogleAdsService {

    private static final DateTimeFormatter GOOGLE_DATE_FORMAT = DateTimeFormatter.BASIC_ISO_DATE;

    private final GoogleAdsClientFactory clientFactory;

    public List<String> listAccessibleCustomerIds(UUID organizationId) {
        return execute(organizationId, client -> {
            try (CustomerServiceClient customerServiceClient = client.getLatestVersion().createCustomerServiceClient()) {
                ListAccessibleCustomersResponse response = customerServiceClient
                        .listAccessibleCustomers(ListAccessibleCustomersRequest.getDefaultInstance());
                List<String> ids = new ArrayList<>();
                for (String resourceName : response.getResourceNamesList()) {
                    ids.add(extractTrailingId(resourceName));
                }
                return ids;
            }
        });
    }

    public CustomerDetails getCustomerDetails(UUID organizationId, String customerId) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            try (GoogleAdsServiceClient adsService = client.getLatestVersion().createGoogleAdsServiceClient()) {
                String query = """
                        SELECT
                          customer.id,
                          customer.descriptive_name,
                          customer.currency_code,
                          customer.time_zone,
                          customer.test_account,
                          customer.manager,
                          customer.status
                        FROM customer
                        LIMIT 1
                        """;
                SearchGoogleAdsRequest request = SearchGoogleAdsRequest.newBuilder()
                        .setCustomerId(normalizedId)
                        .setQuery(query)
                        .build();
                for (GoogleAdsRow row : adsService.search(request).iterateAll()) {
                    Customer customer = row.getCustomer();
                    return new CustomerDetails(
                            String.valueOf(customer.getId()),
                            customer.getDescriptiveName(),
                            customer.getCurrencyCode(),
                            customer.getTimeZone(),
                            customer.getTestAccount(),
                            customer.getManager(),
                            customer.getStatus().name()
                    );
                }
                throw new GoogleAdsIntegrationException(
                        HttpStatus.NOT_FOUND,
                        "GOOGLE_CUSTOMER_NOT_FOUND",
                        "Google Ads customer " + normalizedId + " was not found."
                );
            }
        });
    }

    public List<CampaignMetric> getCampaignMetrics(UUID organizationId, String customerId, LocalDate from, LocalDate to) {
        String normalizedId=normalizeCustomerId(customerId);
        return execute(organizationId,client->{
            try (GoogleAdsServiceClient adsService=client.getLatestVersion().createGoogleAdsServiceClient()) {
                String query="""
                        SELECT campaign.id, campaign.name, campaign.status, segments.date,
                               metrics.impressions, metrics.clicks, metrics.cost_micros,
                               metrics.conversions, metrics.ctr, metrics.average_cpc
                        FROM campaign
                        WHERE segments.date BETWEEN '%s' AND '%s'
                        """.formatted(from,to);
                SearchGoogleAdsRequest request=SearchGoogleAdsRequest.newBuilder().setCustomerId(normalizedId).setQuery(query).build();
                List<CampaignMetric> result=new ArrayList<>();
                for(GoogleAdsRow row:adsService.search(request).iterateAll()) {
                    var campaign=row.getCampaign(); var metrics=row.getMetrics();
                    result.add(new CampaignMetric(String.valueOf(campaign.getId()),campaign.getName(),
                            LocalDate.parse(row.getSegments().getDate()),campaign.getStatus().name(),
                            metrics.getImpressions(),metrics.getClicks(),metrics.getCostMicros(),
                            metrics.getConversions(),metrics.getCtr(),metrics.getAverageCpc()));
                }
                return result;
            }
        });
    }

    public List<ExtendedCampaignMetric> getExtendedCampaignMetrics(UUID organizationId, String customerId,
                                                                   LocalDate from, LocalDate to,
                                                                   List<String> selectFields) {
        String normalizedId = normalizeCustomerId(customerId);
        String selectClause = String.join(", ", selectFields);
        return execute(organizationId, client -> {
            try (GoogleAdsServiceClient adsService = client.getLatestVersion().createGoogleAdsServiceClient()) {
                String query = """
                        SELECT %s
                        FROM campaign
                        WHERE segments.date BETWEEN '%s' AND '%s'
                        """.formatted(selectClause, from, to);
                SearchGoogleAdsRequest request = SearchGoogleAdsRequest.newBuilder()
                        .setCustomerId(normalizedId)
                        .setQuery(query)
                        .build();
                List<ExtendedCampaignMetric> result = new ArrayList<>();
                for (GoogleAdsRow row : adsService.search(request).iterateAll()) {
                    var campaign = row.getCampaign();
                    var metrics = row.getMetrics();
                    result.add(new ExtendedCampaignMetric(
                            String.valueOf(campaign.getId()),
                            campaign.getName(),
                            LocalDate.parse(row.getSegments().getDate()),
                            campaign.getStatus().name(),
                            metrics.getImpressions(),
                            metrics.getClicks(),
                            metrics.getCostMicros(),
                            metrics.hasConversions() ? metrics.getConversions() : null,
                            metrics.hasCostPerConversion() ? metrics.getCostPerConversion() : null,
                            metrics.hasConversionsValue() ? metrics.getConversionsValue() : null,
                            null,
                            metrics.hasViewThroughConversions() ? Double.valueOf(metrics.getViewThroughConversions()) : null,
                            metrics.hasInteractions() ? metrics.getInteractions() : null,
                            metrics.hasInteractionRate() ? metrics.getInteractionRate() : null,
                            metrics.hasAverageCpm() ? metrics.getAverageCpm() : null,
                            metrics.hasCtr() ? metrics.getCtr() : null,
                            metrics.hasAverageCpc() ? metrics.getAverageCpc() : null,
                            metrics.hasInvalidClicks() ? metrics.getInvalidClicks() : null,
                            metrics.hasInvalidClickRate() ? metrics.getInvalidClickRate() : null,
                            row.toString()
                    ));
                }
                return result;
            }
        });
    }

    public CreatedResource createCampaignBudget(UUID organizationId,
                                                String customerId,
                                                String name,
                                                long amountMicros,
                                                String deliveryMethod,
                                                boolean explicitlyShared) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            CampaignBudget budget = CampaignBudget.newBuilder()
                    .setName(name)
                    .setAmountMicros(amountMicros)
                    .setDeliveryMethod(BudgetDeliveryMethod.valueOf(deliveryMethod))
                    .setExplicitlyShared(explicitlyShared)
                    .build();

            CampaignBudgetOperation operation = CampaignBudgetOperation.newBuilder()
                    .setCreate(budget)
                    .build();

            try (CampaignBudgetServiceClient budgetService = client.getLatestVersion().createCampaignBudgetServiceClient()) {
                MutateCampaignBudgetsResponse response = budgetService
                        .mutateCampaignBudgets(normalizedId, List.of(operation));
                String resourceName = response.getResults(0).getResourceName();
                return new CreatedResource(extractTrailingId(resourceName), resourceName);
            }
        });
    }

    public CreatedResource createCampaign(UUID organizationId,
                                          String customerId,
                                          String name,
                                          String channelType,
                                          String budgetResourceName,
                                          String biddingStrategyType,
                                          Long targetCpaMicros,
                                          Double targetRoas,
                                          LocalDate startDate,
                                          LocalDate endDate) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            Campaign.Builder builder = Campaign.newBuilder()
                    .setName(name)
                    .setAdvertisingChannelType(AdvertisingChannelType.valueOf(channelType))
                    .setCampaignBudget(budgetResourceName)
                    .setStatus(CampaignStatus.PAUSED)
                    .setContainsEuPoliticalAdvertising(EuPoliticalAdvertisingStatus.DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING);

            applyBiddingStrategy(builder, biddingStrategyType, targetCpaMicros, targetRoas);

            if (startDate != null) {
                builder.setStartDateTime(startDate.format(GOOGLE_DATE_FORMAT) + " 00:00:00");
            }
            if (endDate != null) {
                builder.setEndDateTime(endDate.format(GOOGLE_DATE_FORMAT) + " 23:59:59");
            }

            CampaignOperation operation = CampaignOperation.newBuilder()
                    .setCreate(builder.build())
                    .build();

            try (CampaignServiceClient campaignService = client.getLatestVersion().createCampaignServiceClient()) {
                MutateCampaignsResponse response = campaignService.mutateCampaigns(normalizedId, List.of(operation));
                String resourceName = response.getResults(0).getResourceName();
                return new CreatedResource(extractTrailingId(resourceName), resourceName);
            }
        });
    }

    public void updateCampaign(UUID organizationId,
                               String customerId,
                               String campaignResourceName,
                               String name,
                               String budgetResourceName,
                               LocalDate startDate,
                               LocalDate endDate) {
        String normalizedId = normalizeCustomerId(customerId);
        execute(organizationId, client -> {
            Campaign.Builder builder = Campaign.newBuilder()
                    .setResourceName(campaignResourceName);

            if (StringUtils.hasText(name)) {
                builder.setName(name);
            }
            if (StringUtils.hasText(budgetResourceName)) {
                builder.setCampaignBudget(budgetResourceName);
            }
            if (startDate != null) {
                builder.setStartDateTime(startDate.format(GOOGLE_DATE_FORMAT) + " 00:00:00");
            }
            if (endDate != null) {
                builder.setEndDateTime(endDate.format(GOOGLE_DATE_FORMAT) + " 23:59:59");
            }

            Campaign updated = builder.build();
            CampaignOperation operation = CampaignOperation.newBuilder()
                    .setUpdate(updated)
                    .setUpdateMask(FieldMasks.allSetFieldsOf(updated))
                    .build();

            try (CampaignServiceClient campaignService = client.getLatestVersion().createCampaignServiceClient()) {
                campaignService.mutateCampaigns(normalizedId, List.of(operation));
                return null;
            }
        });
    }

    public void updateCampaignStatus(UUID organizationId,
                                     String customerId,
                                     String campaignResourceName,
                                     String status) {
        String normalizedId = normalizeCustomerId(customerId);
        execute(organizationId, client -> {
            Campaign updated = Campaign.newBuilder()
                    .setResourceName(campaignResourceName)
                    .setStatus(CampaignStatus.valueOf(status))
                    .build();
            CampaignOperation operation = CampaignOperation.newBuilder()
                    .setUpdate(updated)
                    .setUpdateMask(FieldMasks.allSetFieldsOf(updated))
                    .build();

            try (CampaignServiceClient campaignService = client.getLatestVersion().createCampaignServiceClient()) {
                campaignService.mutateCampaigns(normalizedId, List.of(operation));
                return null;
            }
        });
    }

    public void removeCampaign(UUID organizationId, String customerId, String campaignResourceName) {
        String normalizedId = normalizeCustomerId(customerId);
        execute(organizationId, client -> {
            CampaignOperation operation = CampaignOperation.newBuilder()
                    .setRemove(campaignResourceName)
                    .build();
            try (CampaignServiceClient campaignService = client.getLatestVersion().createCampaignServiceClient()) {
                campaignService.mutateCampaigns(normalizedId, List.of(operation));
                return null;
            }
        });
    }

    public CreatedResource createLeadForm(UUID organizationId, String customerId, String campaignResourceName,
            String businessName, String headline, String description, String callToAction,
            String callToActionDescription, String privacyPolicyUrl, List<String> fields,
            List<String> customQuestions, String webhookUrl, String googleKey, long schemaVersion) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            LeadFormAsset.Builder form = LeadFormAsset.newBuilder().setBusinessName(businessName)
                    .setHeadline(headline).setDescription(description)
                    .setCallToActionType(LeadFormCallToActionType.valueOf(callToAction))
                    .setCallToActionDescription(callToActionDescription).setPrivacyPolicyUrl(privacyPolicyUrl)
                    .addDeliveryMethods(LeadFormDeliveryMethod.newBuilder().setWebhook(WebhookDelivery.newBuilder()
                            .setAdvertiserWebhookUrl(webhookUrl).setGoogleSecret(googleKey)
                            .setPayloadSchemaVersion(schemaVersion)));
            for (String field : fields) form.addFields(LeadFormField.newBuilder()
                    .setInputType(LeadFormFieldUserInputType.valueOf(field)));
            for (String question : customQuestions) form.addCustomQuestionFields(
                    LeadFormCustomQuestionField.newBuilder().setCustomQuestionText(question));
            Asset asset = Asset.newBuilder().setName("CRM lead form " + UUID.randomUUID())
                    .setLeadFormAsset(form).build();
            String assetResource;
            try (AssetServiceClient service = client.getLatestVersion().createAssetServiceClient()) {
                var response = service.mutateAssets(normalizedId,
                        List.of(AssetOperation.newBuilder().setCreate(asset).build()));
                assetResource = response.getResults(0).getResourceName();
            }
            try (CampaignAssetServiceClient service = client.getLatestVersion().createCampaignAssetServiceClient()) {
                service.mutateCampaignAssets(normalizedId, List.of(CampaignAssetOperation.newBuilder()
                        .setCreate(com.google.ads.googleads.v26.resources.CampaignAsset.newBuilder()
                                .setCampaign(campaignResourceName).setAsset(assetResource).setFieldType(
                                        com.google.ads.googleads.v26.enums.AssetFieldTypeEnum.AssetFieldType.LEAD_FORM))
                        .build()));
            }
            return new CreatedResource(extractTrailingId(assetResource), assetResource);
        });
    }

    public CreatedResource createAdGroup(UUID organizationId,
                                         String customerId,
                                         String campaignResourceName,
                                         String name,
                                         String adGroupType,
                                         Long cpcBidMicros,
                                         String status) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            AdGroup.Builder builder = AdGroup.newBuilder()
                    .setName(name)
                    .setCampaign(campaignResourceName)
                    .setType(AdGroupType.valueOf(adGroupType))
                    .setStatus(AdGroupStatus.valueOf(status));

            if (cpcBidMicros != null) {
                builder.setCpcBidMicros(cpcBidMicros);
            }

            AdGroupOperation operation = AdGroupOperation.newBuilder()
                    .setCreate(builder.build())
                    .build();

            try (AdGroupServiceClient adGroupService = client.getLatestVersion().createAdGroupServiceClient()) {
                MutateAdGroupsResponse response = adGroupService.mutateAdGroups(normalizedId, List.of(operation));
                String resourceName = response.getResults(0).getResourceName();
                return new CreatedResource(extractTrailingId(resourceName), resourceName);
            }
        });
    }

    public void updateAdGroup(UUID organizationId,
                              String customerId,
                              String adGroupResourceName,
                              String name,
                              Long cpcBidMicros,
                              String status) {
        String normalizedId = normalizeCustomerId(customerId);
        execute(organizationId, client -> {
            AdGroup.Builder builder = AdGroup.newBuilder()
                    .setResourceName(adGroupResourceName);
            if (StringUtils.hasText(name)) {
                builder.setName(name);
            }
            if (cpcBidMicros != null) {
                builder.setCpcBidMicros(cpcBidMicros);
            }
            if (StringUtils.hasText(status)) {
                builder.setStatus(AdGroupStatus.valueOf(status));
            }
            AdGroup updated = builder.build();
            AdGroupOperation operation = AdGroupOperation.newBuilder()
                    .setUpdate(updated)
                    .setUpdateMask(FieldMasks.allSetFieldsOf(updated))
                    .build();
            try (AdGroupServiceClient adGroupService = client.getLatestVersion().createAdGroupServiceClient()) {
                adGroupService.mutateAdGroups(normalizedId, List.of(operation));
                return null;
            }
        });
    }

    public CreatedResource addLocationCriterion(UUID organizationId,
                                                  String customerId,
                                                  String campaignResourceName,
                                                  long geoTargetConstantId,
                                                  boolean negative) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            String geoTargetResource = ResourceNames.geoTargetConstant(geoTargetConstantId);
            CampaignCriterion criterion = CampaignCriterion.newBuilder()
                    .setCampaign(campaignResourceName)
                    .setNegative(negative)
                    .setLocation(LocationInfo.newBuilder()
                            .setGeoTargetConstant(geoTargetResource)
                            .build())
                    .build();

            CampaignCriterionOperation operation = CampaignCriterionOperation.newBuilder()
                    .setCreate(criterion)
                    .build();

            try (CampaignCriterionServiceClient criterionService = client.getLatestVersion().createCampaignCriterionServiceClient()) {
                MutateCampaignCriteriaResponse response = criterionService
                        .mutateCampaignCriteria(normalizedId, List.of(operation));
                String resourceName = response.getResults(0).getResourceName();
                return new CreatedResource(extractTrailingId(resourceName), resourceName);
            }
        });
    }

    public void removeCampaignCriterion(UUID organizationId, String customerId, String criterionResourceName) {
        String normalizedId = normalizeCustomerId(customerId);
        execute(organizationId, client -> {
            CampaignCriterionOperation operation = CampaignCriterionOperation.newBuilder()
                    .setRemove(criterionResourceName)
                    .build();
            try (CampaignCriterionServiceClient criterionService = client.getLatestVersion().createCampaignCriterionServiceClient()) {
                criterionService.mutateCampaignCriteria(normalizedId, List.of(operation));
                return null;
            }
        });
    }

    public CreatedResource addKeyword(UUID organizationId,
                                      String customerId,
                                      String adGroupResourceName,
                                      String keywordText,
                                      String matchType,
                                      Long cpcBidMicros,
                                      boolean negative) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            AdGroupCriterion.Builder builder = AdGroupCriterion.newBuilder()
                    .setAdGroup(adGroupResourceName)
                    .setNegative(negative)
                    .setKeyword(KeywordInfo.newBuilder()
                            .setText(keywordText)
                            .setMatchType(KeywordMatchType.valueOf(matchType))
                            .build());
            if (!negative && cpcBidMicros != null) {
                builder.setCpcBidMicros(cpcBidMicros);
            }

            AdGroupCriterionOperation operation = AdGroupCriterionOperation.newBuilder()
                    .setCreate(builder.build())
                    .build();

            try (AdGroupCriterionServiceClient criterionService = client.getLatestVersion().createAdGroupCriterionServiceClient()) {
                MutateAdGroupCriteriaResponse response = criterionService
                        .mutateAdGroupCriteria(normalizedId, List.of(operation));
                String resourceName = response.getResults(0).getResourceName();
                return new CreatedResource(extractTrailingId(resourceName), resourceName);
            }
        });
    }

    public void removeAdGroupCriterion(UUID organizationId, String customerId, String criterionResourceName) {
        String normalizedId = normalizeCustomerId(customerId);
        execute(organizationId, client -> {
            AdGroupCriterionOperation operation = AdGroupCriterionOperation.newBuilder()
                    .setRemove(criterionResourceName)
                    .build();
            try (AdGroupCriterionServiceClient criterionService = client.getLatestVersion().createAdGroupCriterionServiceClient()) {
                criterionService.mutateAdGroupCriteria(normalizedId, List.of(operation));
                return null;
            }
        });
    }

    public CreatedResource createResponsiveSearchAd(UUID organizationId,
                                                    String customerId,
                                                    String adGroupResourceName,
                                                    List<String> headlines,
                                                    List<String> descriptions,
                                                    List<String> finalUrls,
                                                    String path1,
                                                    String path2,
                                                    String status) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            ResponsiveSearchAdInfo.Builder rsaBuilder = ResponsiveSearchAdInfo.newBuilder();
            for (String headline : headlines) {
                rsaBuilder.addHeadlines(AdTextAsset.newBuilder().setText(headline).build());
            }
            for (String description : descriptions) {
                rsaBuilder.addDescriptions(AdTextAsset.newBuilder().setText(description).build());
            }
            if (StringUtils.hasText(path1)) {
                rsaBuilder.setPath1(path1);
            }
            if (StringUtils.hasText(path2)) {
                rsaBuilder.setPath2(path2);
            }

            Ad ad = Ad.newBuilder()
                    .addAllFinalUrls(finalUrls)
                    .setResponsiveSearchAd(rsaBuilder.build())
                    .build();

            AdGroupAd adGroupAd = AdGroupAd.newBuilder()
                    .setAdGroup(adGroupResourceName)
                    .setStatus(AdGroupAdStatus.valueOf(status))
                    .setAd(ad)
                    .build();

            AdGroupAdOperation operation = AdGroupAdOperation.newBuilder()
                    .setCreate(adGroupAd)
                    .build();

            try (AdGroupAdServiceClient adGroupAdService = client.getLatestVersion().createAdGroupAdServiceClient()) {
                MutateAdGroupAdsResponse response = adGroupAdService.mutateAdGroupAds(normalizedId, List.of(operation));
                String resourceName = response.getResults(0).getResourceName();
                return new CreatedResource(extractTrailingId(resourceName), resourceName);
            }
        });
    }

    public AdApprovalDetails getAdApprovalStatus(UUID organizationId, String customerId, String adGroupAdResourceName) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            try (GoogleAdsServiceClient adsService = client.getLatestVersion().createGoogleAdsServiceClient()) {
                String query = """
                        SELECT
                          ad_group_ad.resource_name,
                          ad_group_ad.status,
                          ad_group_ad.policy_summary.approval_status
                        FROM ad_group_ad
                        WHERE ad_group_ad.resource_name = '%s'
                        LIMIT 1
                        """.formatted(adGroupAdResourceName.replace("'", "\\'"));

                SearchGoogleAdsRequest request = SearchGoogleAdsRequest.newBuilder()
                        .setCustomerId(normalizedId)
                        .setQuery(query)
                        .build();

                for (GoogleAdsRow row : adsService.search(request).iterateAll()) {
                    AdGroupAd adGroupAd = row.getAdGroupAd();
                    return new AdApprovalDetails(
                            adGroupAd.getStatus().name(),
                            adGroupAd.getPolicySummary().getApprovalStatus().name()
                    );
                }
                return null;
            }
        });
    }

    private void applyBiddingStrategy(Campaign.Builder builder,
                                      String biddingStrategyType,
                                      Long targetCpaMicros,
                                      Double targetRoas) {
        switch (biddingStrategyType) {
            case "MANUAL_CPC" -> builder.setManualCpc(ManualCpc.newBuilder().build());
            case "MAXIMIZE_CONVERSIONS" -> {
                MaximizeConversions.Builder mc = MaximizeConversions.newBuilder();
                if (targetCpaMicros != null) {
                    mc.setTargetCpaMicros(targetCpaMicros);
                }
                builder.setMaximizeConversions(mc.build());
            }
            case "TARGET_CPA" -> {
                TargetCpa.Builder tcpa = TargetCpa.newBuilder();
                if (targetCpaMicros != null) {
                    tcpa.setTargetCpaMicros(targetCpaMicros);
                }
                builder.setTargetCpa(tcpa.build());
            }
            case "TARGET_ROAS" -> {
                TargetRoas.Builder troas = TargetRoas.newBuilder();
                if (targetRoas != null) {
                    troas.setTargetRoas(targetRoas);
                }
                builder.setTargetRoas(troas.build());
            }
            default -> throw new IllegalArgumentException("Unsupported bidding strategy type: " + biddingStrategyType);
        }
    }

    private <T> T execute(UUID organizationId, GoogleAdsCallback<T> callback) {
        GoogleAdsClient client = clientFactory.createClient(organizationId);
        try {
            return callback.doWithClient(client);
        } catch (GoogleAdsException ex) {
            throw translateGoogleAdsException(ex);
        } catch (ApiException ex) {
            throw translateApiException(ex);
        } catch (GoogleAdsIntegrationException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Unexpected Google Ads API error for organization {}", organizationId, ex);
            throw new GoogleAdsIntegrationException(
                    HttpStatus.BAD_GATEWAY,
                    "GOOGLE_ADS_API_ERROR",
                    "Google Ads API request failed: " + ex.getMessage()
            );
        }
    }

    private GoogleAdsIntegrationException translateGoogleAdsException(GoogleAdsException ex) {
        String requestId = ex.getRequestId();
        List<String> details = ex.getGoogleAdsFailure() != null
                ? ex.getGoogleAdsFailure().getErrorsList().stream()
                .map(this::formatGoogleAdsError)
                .toList()
                : List.of();

        HttpStatus status = HttpStatus.BAD_REQUEST;
        String errorCode = "GOOGLE_ADS_API_ERROR";

        if (ex.getGoogleAdsFailure() != null) {
            for (GoogleAdsError err : ex.getGoogleAdsFailure().getErrorsList()) {
                var code = err.getErrorCode();
                if (code.hasAuthenticationError()) {
                    status = HttpStatus.UNAUTHORIZED;
                    errorCode = "GOOGLE_ADS_AUTHENTICATION_ERROR";
                    break;
                }
                if (code.hasAuthorizationError()) {
                    status = HttpStatus.FORBIDDEN;
                    errorCode = "GOOGLE_ADS_AUTHORIZATION_ERROR";
                    break;
                }
                if (code.hasQuotaError()) {
                    status = HttpStatus.TOO_MANY_REQUESTS;
                    errorCode = "GOOGLE_ADS_RATE_LIMIT";
                    break;
                }
            }
        }

        String message = details.isEmpty() ? ex.getMessage() : details.getFirst();
        return new GoogleAdsIntegrationException(status, errorCode, message, requestId, details);
    }

    private GoogleAdsIntegrationException translateApiException(ApiException ex) {
        StatusCode.Code code = ex.getStatusCode() != null ? ex.getStatusCode().getCode() : StatusCode.Code.UNKNOWN;
        String detail = StringUtils.hasText(ex.getMessage()) ? ex.getMessage() : "Google Ads API request failed.";
        return switch (code) {
            case UNAUTHENTICATED -> new GoogleAdsIntegrationException(
                    HttpStatus.UNAUTHORIZED, "GOOGLE_ADS_UNAUTHENTICATED", detail, null, List.of(detail));
            case PERMISSION_DENIED -> new GoogleAdsIntegrationException(
                    HttpStatus.FORBIDDEN, "GOOGLE_ADS_PERMISSION_DENIED", detail, null, List.of(detail));
            case RESOURCE_EXHAUSTED -> new GoogleAdsIntegrationException(
                    HttpStatus.TOO_MANY_REQUESTS, "GOOGLE_ADS_RATE_LIMIT", detail, null, List.of(detail));
            case INVALID_ARGUMENT -> new GoogleAdsIntegrationException(
                    HttpStatus.BAD_REQUEST, "GOOGLE_ADS_INVALID_ARGUMENT", detail, null, List.of(detail));
            case NOT_FOUND -> new GoogleAdsIntegrationException(
                    HttpStatus.NOT_FOUND, "GOOGLE_ADS_NOT_FOUND", detail, null, List.of(detail));
            default -> new GoogleAdsIntegrationException(
                    HttpStatus.BAD_GATEWAY, "GOOGLE_ADS_API_UNAVAILABLE", detail, null, List.of(detail));
        };
    }

    private String formatGoogleAdsError(GoogleAdsError error) {
        return error.getErrorCode() + ": " + error.getMessage();
    }

    private String normalizeCustomerId(String customerId) {
        if (!StringUtils.hasText(customerId)) {
            throw new IllegalArgumentException("Google Ads customerId is required.");
        }
        String normalized = customerId.replace("-", "").trim();
        if (!normalized.matches("\\d{10}")) {
            throw new IllegalArgumentException("Google Ads customerId must be a 10-digit numeric ID.");
        }
        return normalized;
    }

    private String extractTrailingId(String resourceName) {
        int idx = resourceName.lastIndexOf('/');
        return idx >= 0 ? resourceName.substring(idx + 1) : resourceName;
    }

    @FunctionalInterface
    private interface GoogleAdsCallback<T> {
        T doWithClient(GoogleAdsClient client) throws Exception;
    }

    public record CustomerDetails(
            String customerId,
            String descriptiveName,
            String currencyCode,
            String timeZone,
            boolean testAccount,
            boolean managerAccount,
            String status
    ) {
    }

    public CreatedResource uploadImageAsset(UUID organizationId, String customerId, String assetName, byte[] imageBytes) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            try (var assetClient = client.getLatestVersion().createAssetServiceClient()) {
                var asset = com.google.ads.googleads.v26.resources.Asset.newBuilder()
                        .setName(assetName)
                        .setType(AssetType.IMAGE)
                        .setImageAsset(ImageAsset.newBuilder().setData(ByteString.copyFrom(imageBytes)).build())
                        .build();
                var op = com.google.ads.googleads.v26.services.AssetOperation.newBuilder().setCreate(asset).build();
                var response = assetClient.mutateAssets(normalizedId, List.of(op));
                String rn = response.getResults(0).getResourceName();
                return new CreatedResource(rn.substring(rn.lastIndexOf('/') + 1), rn);
            }
        });
    }

    public CreatedResource createResponsiveDisplayAd(UUID organizationId,
                                                     String customerId,
                                                     String adGroupResourceName,
                                                     List<String> headlines,
                                                     String longHeadline,
                                                     List<String> descriptions,
                                                     String businessName,
                                                     List<String> finalUrls,
                                                     String imageAssetResourceName,
                                                     String status) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            try (var adClient = client.getLatestVersion().createAdGroupAdServiceClient()) {
                var rdaBuilder = ResponsiveDisplayAdInfo.newBuilder()
                        .setLongHeadline(AdTextAsset.newBuilder().setText(longHeadline).build())
                        .setBusinessName(businessName)
                        .addMarketingImages(AdImageAsset.newBuilder().setAsset(imageAssetResourceName).build());
                headlines.forEach(h -> rdaBuilder.addHeadlines(AdTextAsset.newBuilder().setText(h).build()));
                descriptions.forEach(d -> rdaBuilder.addDescriptions(AdTextAsset.newBuilder().setText(d).build()));

                var ad = com.google.ads.googleads.v26.resources.Ad.newBuilder()
                        .addAllFinalUrls(finalUrls)
                        .setResponsiveDisplayAd(rdaBuilder.build())
                        .build();
                var adGroupAd = com.google.ads.googleads.v26.resources.AdGroupAd.newBuilder()
                        .setAdGroup(adGroupResourceName)
                        .setStatus(AdGroupAdStatus.valueOf(status))
                        .setAd(ad)
                        .build();
                var op = com.google.ads.googleads.v26.services.AdGroupAdOperation.newBuilder().setCreate(adGroupAd).build();
                var response = adClient.mutateAdGroupAds(normalizedId, List.of(op));
                String rn = response.getResults(0).getResourceName();
                return new CreatedResource(rn.substring(rn.lastIndexOf('/') + 1), rn);
            }
        });
    }

    public record RemoteCampaignInfo(
            String id,
            String resourceName,
            String name,
            String status,
            String channelType,
            String biddingStrategyType
    ) {}

    public List<RemoteCampaignInfo> listRemoteCampaigns(UUID organizationId, String customerId) {
        String normalizedId = normalizeCustomerId(customerId);
        String query = "SELECT campaign.id, campaign.resource_name, campaign.name, campaign.status, "
                + "campaign.advertising_channel_type, campaign.bidding_strategy_type "
                + "FROM campaign WHERE campaign.status != 'REMOVED' ORDER BY campaign.id DESC";
        return execute(organizationId, client -> {
            try (GoogleAdsServiceClient adsService = client.getLatestVersion().createGoogleAdsServiceClient()) {
                SearchGoogleAdsRequest request = SearchGoogleAdsRequest.newBuilder()
                        .setCustomerId(normalizedId)
                        .setQuery(query)
                        .build();
                List<RemoteCampaignInfo> result = new ArrayList<>();
                for (GoogleAdsRow row : adsService.search(request).iterateAll()) {
                    var c = row.getCampaign();
                    result.add(new RemoteCampaignInfo(
                            String.valueOf(c.getId()),
                            c.getResourceName(),
                            c.getName(),
                            c.getStatus().name(),
                            c.getAdvertisingChannelType().name(),
                            c.getBiddingStrategyType().name()
                    ));
                }
                return result;
            }
        });
    }

    public List<FetchedLeadForm> fetchLeadForms(UUID organizationId, String customerId) {
        String normalizedId = normalizeCustomerId(customerId);
        return execute(organizationId, client -> {
            try (GoogleAdsServiceClient adsService = client.getLatestVersion().createGoogleAdsServiceClient()) {
                String query = """
                        SELECT
                          asset.resource_name,
                          asset.id,
                          asset.lead_form_asset.business_name,
                          asset.lead_form_asset.headline,
                          asset.lead_form_asset.description,
                          asset.lead_form_asset.call_to_action_type,
                          asset.lead_form_asset.call_to_action_description,
                          asset.lead_form_asset.privacy_policy_url,
                          asset.lead_form_asset.fields,
                          asset.lead_form_asset.custom_question_fields
                        FROM asset
                        WHERE asset.type = 'LEAD_FORM'
                        """;
                SearchGoogleAdsRequest request = SearchGoogleAdsRequest.newBuilder()
                        .setCustomerId(normalizedId)
                        .setQuery(query)
                        .build();
                List<FetchedLeadForm> result = new ArrayList<>();
                for (GoogleAdsRow row : adsService.search(request).iterateAll()) {
                    Asset asset = row.getAsset();
                    LeadFormAsset lf = asset.getLeadFormAsset();
                    List<String> fields = lf.getFieldsList().stream()
                            .map(f -> f.getInputType().name())
                            .toList();
                    List<String> customQuestions = lf.getCustomQuestionFieldsList().stream()
                            .map(LeadFormCustomQuestionField::getCustomQuestionText)
                            .filter(StringUtils::hasText)
                            .toList();
                    result.add(new FetchedLeadForm(
                            asset.getResourceName(),
                            String.valueOf(asset.getId()),
                            lf.getBusinessName(),
                            lf.getHeadline(),
                            lf.getDescription(),
                            lf.getCallToActionType().name(),
                            lf.getCallToActionDescription(),
                            lf.getPrivacyPolicyUrl(),
                            fields,
                            customQuestions
                    ));
                }
                return result;
            }
        });
    }

    public record FetchedLeadForm(
            String resourceName,
            String assetId,
            String businessName,
            String headline,
            String description,
            String callToAction,
            String callToActionDescription,
            String privacyPolicyUrl,
            List<String> fields,
            List<String> customQuestions
    ) { }

    public record CampaignMetric(String campaignId,String campaignName,LocalDate date,String status,
                                 long impressions,long clicks,long costMicros,double conversions,
                                 double ctr,double averageCpcMicros) { }

    public record ExtendedCampaignMetric(String campaignId, String campaignName, LocalDate date, String status,
                                         long impressions, long clicks, long costMicros,
                                         Double conversions, Double costPerConversionMicros,
                                         Double conversionsValue, Double conversionsValuePerCost,
                                         Double viewThroughConversions, Long interactions, Double interactionRate,
                                         Double averageCpmMicros, Double ctr, Double averageCpcMicros,
                                         Long invalidClicks, Double invalidClickRate, String rawPayload) { }

    public record CreatedResource(String id, String resourceName) {
    }

    public record AdApprovalDetails(String status, String approvalStatus) {
    }
}
