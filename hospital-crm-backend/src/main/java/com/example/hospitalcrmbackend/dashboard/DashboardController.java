package com.example.hospitalcrmbackend.dashboard;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.dashboard.dto.DashboardSummaryResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final OrganizationContext organizationContext;

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> getSummary() {
        UUID orgId = organizationContext.requireOrganizationId();
        UUID userId = null;
        try {
            userId = organizationContext.requireUserUuid();
        } catch (Exception ignored) {
            /* fallback for non-UUID gateway user */
        }
        boolean isServiceDesk = organizationContext.hasRole("ROLE_SERVICE_DESK");
        boolean isContentManager = organizationContext.hasRole("ROLE_CONTENT_MANAGER");
        return ResponseEntity.ok(dashboardService.getSummary(orgId, userId, isServiceDesk, isContentManager));
    }
}
