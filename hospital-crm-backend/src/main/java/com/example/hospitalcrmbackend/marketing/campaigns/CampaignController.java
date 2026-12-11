package com.example.hospitalcrmbackend.marketing.campaigns;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.CampaignResponse;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.CreateCampaignRequest;
import com.example.hospitalcrmbackend.marketing.campaigns.dto.UpdateCampaignRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleLeadFormService;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateGoogleLeadFormRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.GoogleLeadFormResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/marketing/campaigns")
@RequiredArgsConstructor
public class CampaignController {

    private final CampaignService campaignService;
    private final OrganizationContext organizationContext;
    private final GoogleLeadFormService googleLeadFormService;

    @PostMapping("/{campaignId}/google-lead-form")
    public ResponseEntity<GoogleLeadFormResponse> createGoogleLeadForm(@PathVariable UUID campaignId,
            @Valid @RequestBody CreateGoogleLeadFormRequest request) {
        UUID organizationId=organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED).body(googleLeadFormService.create(organizationId,campaignId,request));
    }

    @GetMapping("/{campaignId}/google-lead-form")
    public ResponseEntity<GoogleLeadFormResponse> getGoogleLeadForm(@PathVariable UUID campaignId) {
        UUID organizationId=organizationContext.requireOrganizationId();
        GoogleLeadFormResponse response=googleLeadFormService.get(organizationId,campaignId);
        return response==null?ResponseEntity.notFound().build():ResponseEntity.ok(response);
    }

    @GetMapping("/google-lead-forms")
    public ResponseEntity<List<GoogleLeadFormResponse>> listAllGoogleLeadForms() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(googleLeadFormService.listAll(organizationId));
    }

    @PostMapping("/google-lead-forms/sync")
    public ResponseEntity<List<GoogleLeadFormResponse>> syncGoogleLeadForms() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(googleLeadFormService.syncFromGoogle(organizationId));
    }

    @PostMapping
    public ResponseEntity<CampaignResponse> createCampaign(@Valid @RequestBody CreateCampaignRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED).body(campaignService.createCampaign(organizationId, request));
    }

    @GetMapping("/{campaignId}")
    public ResponseEntity<CampaignResponse> getCampaign(@PathVariable UUID campaignId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(campaignService.getCampaign(organizationId, campaignId));
    }

    @GetMapping
    public ResponseEntity<Page<CampaignResponse>> listCampaigns(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String channelType,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(campaignService.listCampaigns(organizationId, status, channelType, search, pageable));
    }

    @PostMapping("/sync")
    public ResponseEntity<List<CampaignResponse>> syncGoogleCampaigns() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(campaignService.syncFromGoogle(organizationId));
    }

    @PatchMapping("/{campaignId}")
    public ResponseEntity<CampaignResponse> updateCampaign(
            @PathVariable UUID campaignId,
            @Valid @RequestBody UpdateCampaignRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(campaignService.updateCampaign(organizationId, campaignId, request));
    }

    @PostMapping("/{campaignId}/enable")
    public ResponseEntity<CampaignResponse> enableCampaign(@PathVariable UUID campaignId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(campaignService.enableCampaign(organizationId, campaignId));
    }

    @PostMapping("/{campaignId}/pause")
    public ResponseEntity<CampaignResponse> pauseCampaign(@PathVariable UUID campaignId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(campaignService.pauseCampaign(organizationId, campaignId));
    }

    @DeleteMapping("/{campaignId}")
    public ResponseEntity<CampaignResponse> removeCampaign(@PathVariable UUID campaignId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(campaignService.removeCampaign(organizationId, campaignId));
    }
}
