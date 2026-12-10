package com.example.hospitalcrmbackend.marketing.approvals;

import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.approvals.dto.AdApprovalResponse;
import com.example.hospitalcrmbackend.marketing.approvals.dto.AdApprovalSubmitRequest;
import com.example.hospitalcrmbackend.marketing.approvals.entity.AdApprovalRequest;
import com.example.hospitalcrmbackend.marketing.approvals.repository.AdApprovalRequestRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleAdsAdService;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateResponsiveDisplayAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateResponsiveSearchAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.MetaCampaignService;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaAdRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaCampaignRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdApprovalService {
    private static final TypeReference<Map<String, Object>> MAP_TYPE = new TypeReference<>() {};

    private final AdApprovalRequestRepository repository;
    private final GoogleAdsAdService googleAdsAdService;
    private final MetaCampaignService metaCampaignService;
    private final ObjectMapper objectMapper;

    @Transactional
    public AdApprovalResponse submit(UUID organizationId, AdApprovalSubmitRequest req) {
        String payloadJson;
        try {
            payloadJson = objectMapper.writeValueAsString(req.payload());
        } catch (Exception ex) {
            throw new IllegalArgumentException("Invalid ad payload: " + ex.getMessage());
        }
        AdApprovalRequest entity = repository.save(AdApprovalRequest.builder()
                .organizationId(organizationId)
                .provider(req.provider().trim().toUpperCase())
                .requestType(req.requestType().trim().toUpperCase())
                .campaignId(req.campaignId())
                .parentGroupId(req.parentGroupId())
                .campaignName(req.campaignName())
                .groupName(req.groupName())
                .adName(req.adName().trim())
                .previewImageUrl(req.previewImageUrl())
                .payloadJson(payloadJson)
                .status("PENDING_APPROVAL")
                .requestedBy(StringUtils.hasText(req.requestedBy()) ? req.requestedBy().trim() : "Content Manager")
                .build());
        return toResponse(entity);
    }

    @Transactional(readOnly = true)
    public List<AdApprovalResponse> list(UUID organizationId, String status) {
        List<AdApprovalRequest> items = StringUtils.hasText(status)
                ? repository.findAllByOrganizationIdAndStatusOrderByCreatedAtDesc(organizationId, status.trim().toUpperCase())
                : repository.findAllByOrganizationIdOrderByCreatedAtDesc(organizationId);
        return items.stream().map(this::toResponse).toList();
    }

    @Transactional
    public AdApprovalResponse approve(UUID organizationId, UUID id, String reviewedBy) {
        AdApprovalRequest req = repository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Ad approval request not found: " + id));
        if (!"PENDING_APPROVAL".equals(req.getStatus())) {
            throw new IllegalStateException("Only PENDING_APPROVAL requests can be approved.");
        }

        String createdResourceId = publishAd(organizationId, req);
        req.setStatus("APPROVED");
        req.setReviewedBy(StringUtils.hasText(reviewedBy) ? reviewedBy.trim() : "Manager");
        req.setReviewedAt(Instant.now());
        req.setCreatedResourceId(createdResourceId);
        return toResponse(repository.save(req));
    }

    @Transactional
    public AdApprovalResponse reject(UUID organizationId, UUID id, String reviewedBy, String reason) {
        if (!StringUtils.hasText(reason)) {
            throw new IllegalArgumentException("A rejection reason is required.");
        }
        AdApprovalRequest req = repository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Ad approval request not found: " + id));
        if (!"PENDING_APPROVAL".equals(req.getStatus())) {
            throw new IllegalStateException("Only PENDING_APPROVAL requests can be rejected.");
        }
        req.setStatus("REJECTED");
        req.setReviewedBy(StringUtils.hasText(reviewedBy) ? reviewedBy.trim() : "Manager");
        req.setRejectionReason(reason.trim());
        req.setReviewedAt(Instant.now());
        return toResponse(repository.save(req));
    }

    private String publishAd(UUID organizationId, AdApprovalRequest req) {
        return switch (req.getRequestType()) {
            case "GOOGLE_SEARCH_AD" -> {
                if (req.getParentGroupId() == null) {
                    throw new IllegalStateException("Google Ad Group ID is required to publish.");
                }
                var payload = objectMapper.readValue(req.getPayloadJson(), CreateResponsiveSearchAdRequest.class);
                var res = googleAdsAdService.createResponsiveSearchAd(organizationId, req.getParentGroupId(), payload);
                yield res.id().toString();
            }
            case "GOOGLE_DISPLAY_AD" -> {
                if (req.getParentGroupId() == null) {
                    throw new IllegalStateException("Google Ad Group ID is required to publish.");
                }
                var payload = objectMapper.readValue(req.getPayloadJson(), CreateResponsiveDisplayAdRequest.class);
                var res = googleAdsAdService.createResponsiveDisplayAd(organizationId, req.getParentGroupId(), payload);
                yield res.id().toString();
            }
            case "META_CAMPAIGN_WITH_AD" -> {
                var payload = objectMapper.readValue(req.getPayloadJson(), CreateMetaCampaignRequest.class);
                var res = metaCampaignService.create(organizationId, payload);
                yield res.campaignId().toString();
            }
            case "META_AD" -> {
                if (req.getParentGroupId() == null) {
                    throw new IllegalStateException("Meta Ad Set ID is required to publish.");
                }
                var payload = objectMapper.readValue(req.getPayloadJson(), CreateMetaAdRequest.class);
                var res = metaCampaignService.createAd(organizationId, req.getParentGroupId(), payload);
                yield res.getId().toString();
            }
            default -> throw new IllegalArgumentException("Unsupported ad approval type: " + req.getRequestType());
        };
    }

    private AdApprovalResponse toResponse(AdApprovalRequest e) {
        Map<String, Object> payloadMap;
        try {
            payloadMap = objectMapper.readValue(e.getPayloadJson(), MAP_TYPE);
        } catch (Exception ex) {
            payloadMap = Map.of();
        }
        return new AdApprovalResponse(
                e.getId(),
                e.getProvider(),
                e.getRequestType(),
                e.getCampaignId(),
                e.getParentGroupId(),
                e.getCampaignName(),
                e.getGroupName(),
                e.getAdName(),
                e.getPreviewImageUrl(),
                payloadMap,
                e.getStatus(),
                e.getRequestedBy(),
                e.getReviewedBy(),
                e.getRejectionReason(),
                e.getCreatedResourceId(),
                e.getCreatedAt(),
                e.getReviewedAt()
        );
    }
}
