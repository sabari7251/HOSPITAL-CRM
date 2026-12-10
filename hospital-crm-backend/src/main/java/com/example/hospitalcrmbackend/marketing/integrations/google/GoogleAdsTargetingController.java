package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AddKeywordsRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AddLocationCriteriaRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.KeywordResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.LocationCriterionResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/marketing/google/targeting")
@RequiredArgsConstructor
public class GoogleAdsTargetingController {

    private final GoogleAdsTargetingService targetingService;
    private final OrganizationContext organizationContext;

    @PostMapping("/campaigns/{campaignId}/locations")
    public ResponseEntity<List<LocationCriterionResponse>> addLocations(
            @PathVariable UUID campaignId,
            @Valid @RequestBody AddLocationCriteriaRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(targetingService.addLocations(organizationId, campaignId, request));
    }

    @GetMapping("/campaigns/{campaignId}/locations")
    public ResponseEntity<List<LocationCriterionResponse>> listLocations(@PathVariable UUID campaignId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(targetingService.listLocations(organizationId, campaignId));
    }

    @DeleteMapping("/campaigns/{campaignId}/locations/{criterionId}")
    public ResponseEntity<Void> removeLocation(
            @PathVariable UUID campaignId,
            @PathVariable UUID criterionId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        targetingService.removeLocation(organizationId, campaignId, criterionId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/ad-groups/{adGroupId}/keywords")
    public ResponseEntity<List<KeywordResponse>> addKeywords(
            @PathVariable UUID adGroupId,
            @Valid @RequestBody AddKeywordsRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(targetingService.addKeywords(organizationId, adGroupId, request));
    }

    @GetMapping("/ad-groups/{adGroupId}/keywords")
    public ResponseEntity<List<KeywordResponse>> listKeywords(@PathVariable UUID adGroupId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(targetingService.listKeywords(organizationId, adGroupId));
    }

    @DeleteMapping("/ad-groups/{adGroupId}/keywords/{keywordId}")
    public ResponseEntity<Void> removeKeyword(
            @PathVariable UUID adGroupId,
            @PathVariable UUID keywordId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        targetingService.removeKeyword(organizationId, adGroupId, keywordId);
        return ResponseEntity.noContent().build();
    }
}
