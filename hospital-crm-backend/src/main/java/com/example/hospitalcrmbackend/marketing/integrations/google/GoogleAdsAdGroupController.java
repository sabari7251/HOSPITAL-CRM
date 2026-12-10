package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AdGroupResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateAdGroupRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.UpdateAdGroupRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.UpdateAdGroupStatusRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
@RequestMapping("/api/v1/marketing/google/ad-groups")
@RequiredArgsConstructor
public class GoogleAdsAdGroupController {

    private final GoogleAdsAdGroupService adGroupService;
    private final OrganizationContext organizationContext;

    @PostMapping
    public ResponseEntity<AdGroupResponse> createAdGroup(@Valid @RequestBody CreateAdGroupRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED).body(adGroupService.createAdGroup(organizationId, request));
    }

    @GetMapping("/{adGroupId}")
    public ResponseEntity<AdGroupResponse> getAdGroup(@PathVariable UUID adGroupId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adGroupService.getAdGroup(organizationId, adGroupId));
    }

    @GetMapping
    public ResponseEntity<List<AdGroupResponse>> listAdGroups(@RequestParam(required = false) UUID campaignId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adGroupService.listAdGroups(organizationId, campaignId));
    }

    @PatchMapping("/{adGroupId}")
    public ResponseEntity<AdGroupResponse> updateAdGroup(
            @PathVariable UUID adGroupId,
            @Valid @RequestBody UpdateAdGroupRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adGroupService.updateAdGroup(organizationId, adGroupId, request));
    }

    @PatchMapping("/{adGroupId}/status")
    public ResponseEntity<AdGroupResponse> updateAdGroupStatus(
            @PathVariable UUID adGroupId,
            @Valid @RequestBody UpdateAdGroupStatusRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adGroupService.updateStatus(organizationId, adGroupId, request.status()));
    }
}
