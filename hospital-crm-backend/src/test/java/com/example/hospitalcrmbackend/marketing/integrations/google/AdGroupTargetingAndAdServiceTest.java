package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.marketing.campaigns.CampaignService;
import com.example.hospitalcrmbackend.marketing.campaigns.entity.MarketingCampaign;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AdGroupResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AddKeywordsRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AddLocationCriteriaRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AdvertisementResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateAdGroupRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateResponsiveSearchAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.KeywordResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.LocationCriterionResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAdGroup;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAdvertisement;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsKeyword;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsLocationCriterion;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAdGroupRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAdvertisementRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsKeywordRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsLocationCriterionRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.validator.ResponsiveSearchAdValidator;
import com.example.hospitalcrmbackend.marketing.integrations.google.validator.TargetingValidator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdGroupTargetingAndAdServiceTest {

    @Mock
    private GoogleAdsAccountService accountService;
    @Mock
    private CampaignService campaignService;
    @Mock
    private GoogleAdsService googleAdsService;
    @Mock
    private GoogleAdsAdGroupRepository adGroupRepository;
    @Mock
    private GoogleAdsLocationCriterionRepository locationRepository;
    @Mock
    private GoogleAdsKeywordRepository keywordRepository;
    @Mock
    private GoogleAdsAdvertisementRepository advertisementRepository;

    private GoogleAdsAdGroupService adGroupService;
    private GoogleAdsTargetingService targetingService;
    private GoogleAdsAdService adService;

    private UUID orgId;
    private UUID campaignId;
    private UUID adGroupId;
    private GoogleAdsAccount account;
    private MarketingCampaign campaign;
    private GoogleAdsAdGroup adGroup;

    @BeforeEach
    void setUp() {
        adGroupService = new GoogleAdsAdGroupService(accountService, campaignService, googleAdsService, adGroupRepository);
        targetingService = new GoogleAdsTargetingService(
                accountService, campaignService, adGroupService, googleAdsService,
                new TargetingValidator(), locationRepository, keywordRepository);
        adService = new GoogleAdsAdService(
                accountService, adGroupService, googleAdsService,
                new ResponsiveSearchAdValidator(), advertisementRepository);

        orgId = UUID.randomUUID();
        campaignId = UUID.randomUUID();
        adGroupId = UUID.randomUUID();
        account = GoogleAdsAccount.builder()
                .id(UUID.randomUUID())
                .organizationId(orgId)
                .customerId("1234567890")
                .build();
        campaign = MarketingCampaign.builder()
                .id(campaignId)
                .organizationId(orgId)
                .googleResourceName("customers/1234567890/campaigns/111")
                .build();
        adGroup = GoogleAdsAdGroup.builder()
                .id(adGroupId)
                .organizationId(orgId)
                .campaignId(campaignId)
                .googleAdGroupId("222")
                .resourceName("customers/1234567890/adGroups/222")
                .name("Cardiology Consultation")
                .adGroupType("SEARCH_STANDARD")
                .status("ENABLED")
                .build();
    }

    @Test
    void createAdGroupPersistsMappedEntity() {
        when(accountService.requireSelectedAccount(orgId)).thenReturn(account);
        when(campaignService.requireCampaign(orgId, campaignId)).thenReturn(campaign);
        when(googleAdsService.createAdGroup(
                orgId, "1234567890", "customers/1234567890/campaigns/111",
                "Cardiology Consultation", "SEARCH_STANDARD", 1_500_000L, "ENABLED"))
                .thenReturn(new GoogleAdsService.CreatedResource("222", "customers/1234567890/adGroups/222"));
        when(adGroupRepository.save(any(GoogleAdsAdGroup.class))).thenAnswer(inv -> {
            GoogleAdsAdGroup saved = inv.getArgument(0);
            saved.setId(adGroupId);
            return saved;
        });

        AdGroupResponse response = adGroupService.createAdGroup(orgId,
                new CreateAdGroupRequest(campaignId, "Cardiology Consultation", "SEARCH_STANDARD", 1_500_000L, "ENABLED"));

        assertThat(response.googleAdGroupId()).isEqualTo("222");
        assertThat(response.cpcBidMicros()).isEqualTo(1_500_000L);
    }

    @Test
    void addLocationsAndKeywordsSupportMatchTypesAndValidation() {
        when(accountService.requireSelectedAccount(orgId)).thenReturn(account);
        when(campaignService.requireCampaign(orgId, campaignId)).thenReturn(campaign);
        when(adGroupRepository.findByIdAndOrganizationId(adGroupId, orgId)).thenReturn(Optional.of(adGroup));

        when(googleAdsService.addLocationCriterion(
                orgId, "1234567890", "customers/1234567890/campaigns/111", 2840L, false))
                .thenReturn(new GoogleAdsService.CreatedResource("333", "customers/1234567890/campaignCriteria/111~333"));
        when(locationRepository.save(any(GoogleAdsLocationCriterion.class))).thenAnswer(inv -> {
            GoogleAdsLocationCriterion saved = inv.getArgument(0);
            saved.setId(UUID.randomUUID());
            return saved;
        });

        List<LocationCriterionResponse> locations = targetingService.addLocations(orgId, campaignId,
                new AddLocationCriteriaRequest(List.of(
                        new AddLocationCriteriaRequest.LocationTargetItem(2840L, "United States", false))));

        assertThat(locations).hasSize(1);
        assertThat(locations.getFirst().geoTargetConstant()).isEqualTo("geoTargetConstants/2840");

        when(googleAdsService.addKeyword(
                eq(orgId), eq("1234567890"), eq("customers/1234567890/adGroups/222"),
                eq("heart specialist near me"), eq("EXACT"), eq(2_000_000L), eq(false)))
                .thenReturn(new GoogleAdsService.CreatedResource("444", "customers/1234567890/adGroupCriteria/222~444"));
        when(keywordRepository.save(any(GoogleAdsKeyword.class))).thenAnswer(inv -> {
            GoogleAdsKeyword saved = inv.getArgument(0);
            saved.setId(UUID.randomUUID());
            return saved;
        });

        List<KeywordResponse> keywords = targetingService.addKeywords(orgId, adGroupId,
                new AddKeywordsRequest(List.of(
                        new AddKeywordsRequest.KeywordItem("heart specialist near me", "EXACT", 2_000_000L, false))));

        assertThat(keywords).hasSize(1);
        assertThat(keywords.getFirst().matchType()).isEqualTo("EXACT");
    }

    @Test
    void createResponsiveSearchAdValidatesAndSyncsApproval() {
        when(accountService.requireSelectedAccount(orgId)).thenReturn(account);
        when(adGroupRepository.findByIdAndOrganizationId(adGroupId, orgId)).thenReturn(Optional.of(adGroup));
        when(googleAdsService.createResponsiveSearchAd(
                eq(orgId), eq("1234567890"), eq("customers/1234567890/adGroups/222"),
                any(), any(), any(), eq("cardiology"), eq("book-now"), eq("PAUSED")))
                .thenReturn(new GoogleAdsService.CreatedResource("555", "customers/1234567890/adGroupAds/222~555"));
        when(advertisementRepository.save(any(GoogleAdsAdvertisement.class))).thenAnswer(inv -> {
            GoogleAdsAdvertisement saved = inv.getArgument(0);
            if (saved.getId() == null) {
                saved.setId(UUID.randomUUID());
            }
            return saved;
        });

        CreateResponsiveSearchAdRequest request = new CreateResponsiveSearchAdRequest(
                List.of("Expert Cardiology Care", "Book Heart Specialist", "24/7 Cardiac Clinic"),
                List.of("Comprehensive heart diagnostics and same-week appointments.", "Trusted specialists near you."),
                List.of("https://hospitalcrm.example.com/cardiology"),
                "cardiology",
                "book-now",
                "PAUSED"
        );

        AdvertisementResponse created = adService.createResponsiveSearchAd(orgId, adGroupId, request);
        assertThat(created.googleAdId()).isEqualTo("555");
        assertThat(created.headlines()).hasSize(3);

        GoogleAdsAdvertisement stored = GoogleAdsAdvertisement.builder()
                .id(created.id())
                .organizationId(orgId)
                .adGroupId(adGroupId)
                .googleAdId("555")
                .resourceName("customers/1234567890/adGroupAds/222~555")
                .adType("RESPONSIVE_SEARCH_AD")
                .headlinesJson("[\"Expert Cardiology Care\",\"Book Heart Specialist\",\"24/7 Cardiac Clinic\"]")
                .descriptionsJson("[\"Comprehensive heart diagnostics\",\"Trusted specialists\"]")
                .finalUrlsJson("[\"https://hospitalcrm.example.com/cardiology\"]")
                .status("PAUSED")
                .approvalStatus("UNKNOWN")
                .build();

        when(advertisementRepository.findByIdAndOrganizationId(created.id(), orgId)).thenReturn(Optional.of(stored));
        when(googleAdsService.getAdApprovalStatus(orgId, "1234567890", "customers/1234567890/adGroupAds/222~555"))
                .thenReturn(new GoogleAdsService.AdApprovalDetails("PAUSED", "APPROVED"));

        AdvertisementResponse synced = adService.getAdvertisement(orgId, created.id(), true);
        assertThat(synced.approvalStatus()).isEqualTo("APPROVED");
    }

    @Test
    void responsiveSearchAdRejectsHeadlineOver30CharsAndInvalidUrl() {
        CreateResponsiveSearchAdRequest longHeadline = new CreateResponsiveSearchAdRequest(
                List.of("This headline is definitely way longer than thirty characters", "Headline Two", "Headline Three"),
                List.of("Description One", "Description Two"),
                List.of("https://hospitalcrm.example.com"),
                null,
                null,
                "PAUSED"
        );

        assertThatThrownBy(() -> adService.createResponsiveSearchAd(orgId, adGroupId, longHeadline))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("30 characters");

        CreateResponsiveSearchAdRequest badUrl = new CreateResponsiveSearchAdRequest(
                List.of("Headline One", "Headline Two", "Headline Three"),
                List.of("Description One", "Description Two"),
                List.of("ftp://invalid-scheme.example.com"),
                null,
                null,
                "PAUSED"
        );

        assertThatThrownBy(() -> adService.createResponsiveSearchAd(orgId, adGroupId, badUrl))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Invalid finalUrl");
    }
}
