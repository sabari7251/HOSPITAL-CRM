package com.example.hospitalcrmbackend.admin.controller;

import com.example.hospitalcrmbackend.admin.dto.AdEngineConfigRequest;
import com.example.hospitalcrmbackend.admin.dto.AdEngineConfigResponse;
import com.example.hospitalcrmbackend.admin.dto.FailureQueryRequest;
import com.example.hospitalcrmbackend.admin.dto.FailureQueryResponse;
import com.example.hospitalcrmbackend.admin.dto.FailureQueryStatusRequest;
import com.example.hospitalcrmbackend.admin.dto.PermissionDto;
import com.example.hospitalcrmbackend.admin.dto.RolePermissionsUpdateRequest;
import com.example.hospitalcrmbackend.admin.dto.RoleRequest;
import com.example.hospitalcrmbackend.admin.dto.RoleResponse;
import com.example.hospitalcrmbackend.admin.dto.UserRequest;
import com.example.hospitalcrmbackend.admin.dto.UserResponse;
import com.example.hospitalcrmbackend.admin.dto.UserRoleAssignRequest;
import com.example.hospitalcrmbackend.admin.entity.AdProvider;
import com.example.hospitalcrmbackend.admin.entity.DepartmentType;
import com.example.hospitalcrmbackend.admin.entity.FailureStatus;
import com.example.hospitalcrmbackend.admin.service.AdminService;
import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.common.security.OrganizationPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final OrganizationContext organizationContext;

    private String currentActor() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof OrganizationPrincipal principal) {
            return principal.userId();
        }
        return "admin";
    }

    // ── Permissions ───────────────────────────────────────────────────────────

    @GetMapping("/permissions")
    public ResponseEntity<List<PermissionDto>> listPermissions() {
        organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.listPermissions());
    }

    // ── Roles ─────────────────────────────────────────────────────────────────

    @GetMapping("/roles")
    public ResponseEntity<List<RoleResponse>> listRoles() {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.listRoles(orgId));
    }

    @PostMapping("/roles")
    public ResponseEntity<RoleResponse> createRole(@Valid @RequestBody RoleRequest request) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createRole(orgId, request));
    }

    @PutMapping("/roles/{roleId}")
    public ResponseEntity<RoleResponse> updateRole(
            @PathVariable UUID roleId,
            @Valid @RequestBody RoleRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.updateRole(orgId, roleId, request));
    }

    @PutMapping("/roles/{roleId}/permissions")
    public ResponseEntity<RoleResponse> updateRolePermissions(
            @PathVariable UUID roleId,
            @Valid @RequestBody RolePermissionsUpdateRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.updateRolePermissions(orgId, roleId, request));
    }

    @DeleteMapping("/roles/{roleId}")
    public ResponseEntity<Void> deleteRole(@PathVariable UUID roleId) {
        UUID orgId = organizationContext.requireOrganizationId();
        adminService.deleteRole(orgId, roleId);
        return ResponseEntity.noContent().build();
    }

    // ── Users ─────────────────────────────────────────────────────────────────

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> listUsers(
            @RequestParam(required = false) DepartmentType department
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.listUsers(orgId, department));
    }

    @PostMapping("/users")
    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody UserRequest request) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createUser(orgId, request));
    }

    @PutMapping("/users/{userId}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable UUID userId,
            @Valid @RequestBody UserRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.updateUser(orgId, userId, request));
    }

    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<UserResponse> assignUserRole(
            @PathVariable UUID userId,
            @Valid @RequestBody UserRoleAssignRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.assignRole(orgId, userId, request.roleId()));
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID userId) {
        UUID orgId = organizationContext.requireOrganizationId();
        adminService.deleteUser(orgId, userId);
        return ResponseEntity.noContent().build();
    }

    // ── Ad Engine Configurations (Google & Meta) ──────────────────────────────

    @GetMapping("/ad-engines")
    public ResponseEntity<List<AdEngineConfigResponse>> listAdEngineConfigs() {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.listAdEngineConfigs(orgId));
    }

    @PutMapping("/ad-engines/{provider}")
    public ResponseEntity<AdEngineConfigResponse> upsertAdEngineConfig(
            @PathVariable AdProvider provider,
            @Valid @RequestBody AdEngineConfigRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.upsertAdEngineConfig(orgId, provider, request, currentActor()));
    }

    // ── Google & Meta Failure Queries ─────────────────────────────────────────

    @GetMapping("/failure-queries")
    public ResponseEntity<List<FailureQueryResponse>> listFailureQueries(
            @RequestParam(required = false) AdProvider provider,
            @RequestParam(required = false) FailureStatus status
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.listFailureQueries(orgId, provider, status));
    }

    @PostMapping("/failure-queries")
    public ResponseEntity<FailureQueryResponse> createFailureQuery(@Valid @RequestBody FailureQueryRequest request) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createFailureQuery(orgId, request));
    }

    @PatchMapping("/failure-queries/{queryId}/status")
    public ResponseEntity<FailureQueryResponse> updateFailureQueryStatus(
            @PathVariable UUID queryId,
            @Valid @RequestBody FailureQueryStatusRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(adminService.updateFailureQueryStatus(orgId, queryId, request, currentActor()));
    }
}
