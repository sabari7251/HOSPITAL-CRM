package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaAdSetRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaCampaignRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaCampaignDetailResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaCampaignStatusRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaCampaignWizardResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAd;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaAdSet;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaCampaign;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/integrations/meta/campaigns")
@RequiredArgsConstructor
public class MetaCampaignController {
    private final MetaCampaignService campaignService;
    private final OrganizationContext organizationContext;

    @PostMapping
    public ResponseEntity<MetaCampaignWizardResponse> create(@Valid @RequestBody CreateMetaCampaignRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(campaignService.create(organizationContext.requireOrganizationId(), request));
    }

    @GetMapping
    public ResponseEntity<List<MetaCampaign>> list() {
        return ResponseEntity.ok(campaignService.list(organizationContext.requireOrganizationId()));
    }

    @PostMapping("/sync")
    public ResponseEntity<List<MetaCampaign>> sync() {
        return ResponseEntity.ok(campaignService.syncFromMeta(organizationContext.requireOrganizationId()));
    }

    @GetMapping("/{campaignId}")
    public ResponseEntity<MetaCampaignDetailResponse> getDetail(@PathVariable UUID campaignId) {
        return ResponseEntity.ok(campaignService.getDetail(organizationContext.requireOrganizationId(), campaignId));
    }

    @PostMapping(value = "/ad-images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadAdImage(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(campaignService.uploadAdImage(organizationContext.requireOrganizationId(), file));
    }

    @PostMapping("/{campaignId}/ad-sets")
    public ResponseEntity<MetaAdSet> createAdSet(@PathVariable UUID campaignId,
                                                 @Valid @RequestBody CreateMetaAdSetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(campaignService.createAdSet(organizationContext.requireOrganizationId(), campaignId, request));
    }

    @PostMapping("/ad-sets/{adSetId}/ads")
    public ResponseEntity<MetaAd> createAd(@PathVariable UUID adSetId,
                                           @Valid @RequestBody CreateMetaAdRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(campaignService.createAd(organizationContext.requireOrganizationId(), adSetId, request));
    }

    @PatchMapping("/{campaignId}/status")
    public ResponseEntity<MetaCampaign> updateStatus(@PathVariable UUID campaignId,
                                                     @Valid @RequestBody MetaCampaignStatusRequest request) {
        return ResponseEntity.ok(campaignService.changeStatus(organizationContext.requireOrganizationId(), campaignId,
                request.status().trim().toUpperCase()));
    }

    @PatchMapping("/ad-sets/{adSetId}/status")
    public ResponseEntity<MetaAdSet> updateAdSetStatus(@PathVariable UUID adSetId,
                                                       @Valid @RequestBody MetaCampaignStatusRequest request) {
        return ResponseEntity.ok(campaignService.changeAdSetStatus(organizationContext.requireOrganizationId(), adSetId,
                request.status().trim().toUpperCase()));
    }

    @PatchMapping("/ads/{adId}/status")
    public ResponseEntity<MetaAd> updateAdStatus(@PathVariable UUID adId,
                                                 @Valid @RequestBody MetaCampaignStatusRequest request) {
        return ResponseEntity.ok(campaignService.changeAdStatus(organizationContext.requireOrganizationId(), adId,
                request.status().trim().toUpperCase()));
    }
}
