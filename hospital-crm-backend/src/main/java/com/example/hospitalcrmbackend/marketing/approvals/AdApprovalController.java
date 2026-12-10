package com.example.hospitalcrmbackend.marketing.approvals;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.approvals.dto.AdApprovalResponse;
import com.example.hospitalcrmbackend.marketing.approvals.dto.AdApprovalSubmitRequest;
import com.example.hospitalcrmbackend.marketing.approvals.dto.ApprovalDecisionRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/marketing/approvals/ads")
@RequiredArgsConstructor
public class AdApprovalController {
    private final AdApprovalService approvalService;
    private final OrganizationContext organizationContext;

    @PostMapping
    public ResponseEntity<AdApprovalResponse> submit(@Valid @RequestBody AdApprovalSubmitRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(approvalService.submit(organizationContext.requireOrganizationId(), request));
    }

    @GetMapping
    public ResponseEntity<List<AdApprovalResponse>> list(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(approvalService.list(organizationContext.requireOrganizationId(), status));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<AdApprovalResponse> approve(
            @PathVariable UUID id,
            @RequestBody(required = false) ApprovalDecisionRequest request) {
        String reviewedBy = request == null ? null : request.reviewedBy();
        return ResponseEntity.ok(approvalService.approve(organizationContext.requireOrganizationId(), id, reviewedBy));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<AdApprovalResponse> reject(
            @PathVariable UUID id,
            @RequestBody ApprovalDecisionRequest request) {
        String reviewedBy = request == null ? null : request.reviewedBy();
        String reason = request == null ? null : request.reason();
        return ResponseEntity.ok(approvalService.reject(organizationContext.requireOrganizationId(), id, reviewedBy, reason));
    }
}
