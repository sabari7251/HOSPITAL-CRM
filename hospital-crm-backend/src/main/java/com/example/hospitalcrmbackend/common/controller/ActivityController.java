package com.example.hospitalcrmbackend.common.controller;

import com.example.hospitalcrmbackend.common.dto.ActivityResponse;
import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.common.service.ActivityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/activities")
@RequiredArgsConstructor
public class ActivityController {

    private final ActivityService activityService;
    private final OrganizationContext organizationContext;

    @GetMapping
    public ResponseEntity<List<ActivityResponse>> list(
            @RequestParam(required = false) UUID userId,
            @RequestParam(required = false, defaultValue = "ALL") String type,
            @RequestParam(required = false, defaultValue = "100") int limit
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        UUID effectiveUserId = organizationContext.hasRole("ROLE_SERVICE_DESK")
                ? organizationContext.requireUserUuid()
                : userId;
        int safeLimit = Math.min(Math.max(limit, 1), 200);
        return ResponseEntity.ok(activityService.listActivities(orgId, effectiveUserId, type, safeLimit));
    }
}
