package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AdvertisementResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateResponsiveDisplayAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateResponsiveSearchAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.ImageAssetResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/marketing/google/ads")
@RequiredArgsConstructor
public class GoogleAdsAdController {

    private final GoogleAdsAdService adService;
    private final OrganizationContext organizationContext;

    @PostMapping("/ad-groups/{adGroupId}/responsive-search")
    public ResponseEntity<AdvertisementResponse> createResponsiveSearchAd(
            @PathVariable UUID adGroupId,
            @Valid @RequestBody CreateResponsiveSearchAdRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adService.createResponsiveSearchAd(organizationId, adGroupId, request));
    }

    @PostMapping("/ad-groups/{adGroupId}/responsive-display")
    public ResponseEntity<AdvertisementResponse> createResponsiveDisplayAd(
            @PathVariable UUID adGroupId,
            @Valid @RequestBody CreateResponsiveDisplayAdRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adService.createResponsiveDisplayAd(organizationId, adGroupId, request));
    }

    @PostMapping(value = "/assets/images/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImageAssetResponse> uploadImageFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String name) throws Exception {
        UUID organizationId = organizationContext.requireOrganizationId();
        String assetName = StringUtils.hasText(name) ? name : file.getOriginalFilename();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adService.uploadImageAsset(organizationId, assetName, file.getBytes()));
    }

    @PostMapping("/assets/images/from-url")
    public ResponseEntity<ImageAssetResponse> uploadImageFromUrl(@RequestBody Map<String, String> body) throws Exception {
        UUID organizationId = organizationContext.requireOrganizationId();
        String imageUrl = body.get("imageUrl");
        if (!StringUtils.hasText(imageUrl)) {
            throw new IllegalArgumentException("imageUrl is required.");
        }
        try (var in = URI.create(imageUrl.trim()).toURL().openStream()) {
            byte[] bytes = in.readAllBytes();
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(adService.uploadImageAsset(organizationId, body.get("name"), bytes));
        }
    }

    @GetMapping("/{adId}")
    public ResponseEntity<AdvertisementResponse> getAdvertisement(
            @PathVariable UUID adId,
            @RequestParam(defaultValue = "false") boolean syncApproval) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adService.getAdvertisement(organizationId, adId, syncApproval));
    }

    @GetMapping
    public ResponseEntity<List<AdvertisementResponse>> listAll(@RequestParam(required = false) UUID adGroupId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        if (adGroupId != null) {
            return ResponseEntity.ok(adService.listByAdGroup(organizationId, adGroupId));
        }
        return ResponseEntity.ok(adService.listAll(organizationId));
    }

    @GetMapping("/ad-groups/{adGroupId}")
    public ResponseEntity<List<AdvertisementResponse>> listAdvertisements(@PathVariable UUID adGroupId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adService.listByAdGroup(organizationId, adGroupId));
    }
}
