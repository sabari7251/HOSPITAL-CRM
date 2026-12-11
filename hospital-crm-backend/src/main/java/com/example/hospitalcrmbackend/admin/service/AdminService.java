package com.example.hospitalcrmbackend.admin.service;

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
import com.example.hospitalcrmbackend.admin.entity.AdEngineConfig;
import com.example.hospitalcrmbackend.admin.entity.AdProvider;
import com.example.hospitalcrmbackend.admin.entity.CrmPermission;
import com.example.hospitalcrmbackend.admin.entity.CrmRole;
import com.example.hospitalcrmbackend.admin.entity.CrmUser;
import com.example.hospitalcrmbackend.admin.entity.DepartmentType;
import com.example.hospitalcrmbackend.admin.entity.FailureSeverity;
import com.example.hospitalcrmbackend.admin.entity.FailureStatus;
import com.example.hospitalcrmbackend.admin.entity.IntegrationFailureQuery;
import com.example.hospitalcrmbackend.admin.entity.UserStatus;
import com.example.hospitalcrmbackend.admin.repository.AdEngineConfigRepository;
import com.example.hospitalcrmbackend.admin.repository.CrmPermissionRepository;
import com.example.hospitalcrmbackend.admin.repository.CrmRoleRepository;
import com.example.hospitalcrmbackend.admin.repository.CrmUserRepository;
import com.example.hospitalcrmbackend.admin.repository.IntegrationFailureQueryRepository;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingOAuthIntegration;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import com.example.hospitalcrmbackend.marketing.auth.repository.MarketingOAuthIntegrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final CrmUserRepository userRepository;
    private final CrmRoleRepository roleRepository;
    private final CrmPermissionRepository permissionRepository;
    private final AdEngineConfigRepository adEngineConfigRepository;
    private final IntegrationFailureQueryRepository failureQueryRepository;
    private final MarketingOAuthIntegrationRepository oauthIntegrationRepository;
    private final RoleProfileProvisioningService profileProvisioningService;
    private final PasswordEncoder passwordEncoder;

    // ── Pure helpers ──────────────────────────────────────────────────────────

    public static String normalizeCode(String rawCode) {
        return rawCode.trim().toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9_]+", "_");
    }

    public static PermissionDto toPermissionDto(CrmPermission p) {
        return new PermissionDto(p.getId(), p.getCode(), p.getModule(), p.getName(), p.getDescription());
    }

    public static RoleResponse toRoleResponse(CrmRole role, long userCount) {
        List<PermissionDto> perms = role.getPermissions().stream()
                .sorted(Comparator.comparing(CrmPermission::getModule).thenComparing(CrmPermission::getCode))
                .map(AdminService::toPermissionDto)
                .toList();
        return new RoleResponse(
                role.getId(),
                role.getCode(),
                role.getName(),
                role.getDepartment(),
                role.getDescription(),
                role.isSystemRole(),
                role.isActive(),
                userCount,
                perms,
                role.getCreatedAt(),
                role.getUpdatedAt()
        );
    }

    public static UserResponse toUserResponse(CrmUser user) {
        CrmRole role = user.getRole();
        List<String> permissionCodes = role == null
                ? List.of()
                : role.getPermissions().stream().map(CrmPermission::getCode).sorted().toList();
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getDepartment(),
                role != null ? role.getId() : null,
                role != null ? role.getCode() : null,
                role != null ? role.getName() : null,
                user.getStatus(),
                permissionCodes,
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }

    public static FailureQueryResponse toFailureQueryResponse(IntegrationFailureQuery q) {
        return new FailureQueryResponse(
                q.getId(),
                q.getProvider(),
                q.getTitle(),
                q.getErrorCode(),
                q.getDescription(),
                q.getReportedByUserId(),
                q.getReportedByName(),
                q.getSeverity(),
                q.getStatus(),
                q.getResolutionNotes(),
                q.getResolvedBy(),
                q.getResolvedAt(),
                q.getCreatedAt(),
                q.getUpdatedAt()
        );
    }

    // ── Permissions ───────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<PermissionDto> listPermissions() {
        return permissionRepository.findAllByOrderByModuleAscCodeAsc()
                .stream()
                .map(AdminService::toPermissionDto)
                .toList();
    }

    // ── Roles ─────────────────────────────────────────────────────────────────

    @Transactional
    public List<RoleResponse> listRoles(UUID organizationId) {
        List<CrmRole> roles = roleRepository.findByOrganizationIdOrderByNameAsc(organizationId);
        if (roles.isEmpty()) {
            roles = seedDefaultRoles(organizationId);
        }
        return roles.stream()
                .map(r -> toRoleResponse(r, userRepository.countByOrganizationIdAndRoleId(organizationId, r.getId())))
                .toList();
    }

    @Transactional
    public RoleResponse createRole(UUID organizationId, RoleRequest request) {
        String code = normalizeCode(request.code());
        if (roleRepository.existsByOrganizationIdAndCode(organizationId, code)) {
            throw new IllegalArgumentException("Role with code '" + code + "' already exists.");
        }
        Set<CrmPermission> permissions = resolvePermissions(request.permissionCodes());
        CrmRole role = CrmRole.builder()
                .organizationId(organizationId)
                .code(code)
                .name(request.name().trim())
                .department(request.department())
                .description(request.description())
                .systemRole(false)
                .active(request.active() == null || request.active())
                .permissions(permissions)
                .build();
        CrmRole saved = roleRepository.save(role);
        return toRoleResponse(saved, 0);
    }

    @Transactional
    public RoleResponse updateRole(UUID organizationId, UUID roleId, RoleRequest request) {
        CrmRole role = roleRepository.findByIdAndOrganizationId(roleId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleId));
        String code = normalizeCode(request.code());
        if (!role.getCode().equals(code) && roleRepository.existsByOrganizationIdAndCode(organizationId, code)) {
            throw new IllegalArgumentException("Role with code '" + code + "' already exists.");
        }
        if (!role.isSystemRole()) {
            role.setCode(code);
        }
        role.setName(request.name().trim());
        role.setDepartment(request.department());
        role.setDescription(request.description());
        if (request.active() != null) {
            role.setActive(request.active());
        }
        if (request.permissionCodes() != null) {
            role.setPermissions(resolvePermissions(request.permissionCodes()));
        }
        CrmRole saved = roleRepository.save(role);
        return toRoleResponse(saved, userRepository.countByOrganizationIdAndRoleId(organizationId, saved.getId()));
    }

    @Transactional
    public RoleResponse updateRolePermissions(UUID organizationId, UUID roleId, RolePermissionsUpdateRequest request) {
        CrmRole role = roleRepository.findByIdAndOrganizationId(roleId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleId));
        role.setPermissions(resolvePermissions(request.permissionCodes()));
        CrmRole saved = roleRepository.save(role);
        return toRoleResponse(saved, userRepository.countByOrganizationIdAndRoleId(organizationId, saved.getId()));
    }

    @Transactional
    public void deleteRole(UUID organizationId, UUID roleId) {
        CrmRole role = roleRepository.findByIdAndOrganizationId(roleId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleId));
        if (role.isSystemRole()) {
            throw new IllegalStateException("System roles cannot be deleted.");
        }
        roleRepository.delete(role);
    }

    // ── Users ─────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<UserResponse> listUsers(UUID organizationId, DepartmentType department) {
        List<CrmUser> users = department == null
                ? userRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId)
                : userRepository.findByOrganizationIdAndDepartmentOrderByFullNameAsc(organizationId, department);
        return users.stream().map(AdminService::toUserResponse).toList();
    }

    @Transactional
    public UserResponse createUser(UUID organizationId, UserRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByOrganizationIdAndEmailIgnoreCase(organizationId, email)) {
            throw new IllegalArgumentException("User with email '" + email + "' already exists.");
        }
        CrmRole role = resolveRole(organizationId, request.roleId());
        CrmUser user = CrmUser.builder()
                .organizationId(organizationId)
                .fullName(request.fullName().trim())
                .email(email)
                .phone(request.phone() != null ? request.phone().trim() : null)
                .passwordHash(StringUtils.hasText(request.password()) ? passwordEncoder.encode(request.password()) : null)
                .department(request.department())
                .role(role)
                .status(request.status() != null ? request.status() : UserStatus.ACTIVE)
                .build();
        CrmUser saved = userRepository.save(user);
        profileProvisioningService.ensureProfileForUser(
                saved, request.shiftWindow(), request.primaryChannel(), request.specialization(), request.departmentScope());
        return toUserResponse(saved);
    }

    @Transactional
    public UserResponse updateUser(UUID organizationId, UUID userId, UserRequest request) {
        CrmUser user = userRepository.findByIdAndOrganizationId(userId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (!user.getEmail().equalsIgnoreCase(email)
                && userRepository.existsByOrganizationIdAndEmailIgnoreCase(organizationId, email)) {
            throw new IllegalArgumentException("User with email '" + email + "' already exists.");
        }
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(request.phone() != null ? request.phone().trim() : null);
        user.setDepartment(request.department());
        if (request.roleId() != null) {
            user.setRole(resolveRole(organizationId, request.roleId()));
        }
        if (request.status() != null) {
            user.setStatus(request.status());
        }
        if (StringUtils.hasText(request.password())) {
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }
        CrmUser saved = userRepository.save(user);
        profileProvisioningService.ensureProfileForUser(
                saved, request.shiftWindow(), request.primaryChannel(), request.specialization(), request.departmentScope());
        return toUserResponse(saved);
    }

    @Transactional
    public UserResponse assignRole(UUID organizationId, UUID userId, UUID roleId) {
        CrmUser user = userRepository.findByIdAndOrganizationId(userId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        CrmRole role = roleRepository.findByIdAndOrganizationId(roleId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleId));
        user.setRole(role);
        user.setDepartment(role.getDepartment());
        return toUserResponse(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(UUID organizationId, UUID userId) {
        CrmUser user = userRepository.findByIdAndOrganizationId(userId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        userRepository.delete(user);
    }

    // ── Ad Engine Configurations (Google & Meta) ──────────────────────────────

    @Transactional(readOnly = true)
    public List<AdEngineConfigResponse> listAdEngineConfigs(UUID organizationId) {
        Map<AdProvider, AdEngineConfig> existing = adEngineConfigRepository
                .findByOrganizationIdOrderByProviderAsc(organizationId)
                .stream()
                .collect(Collectors.toMap(AdEngineConfig::getProvider, c -> c));

        return Arrays.stream(AdProvider.values())
                .map(provider -> buildAdEngineResponse(organizationId, provider, existing.get(provider)))
                .toList();
    }

    @Transactional
    public AdEngineConfigResponse upsertAdEngineConfig(
            UUID organizationId,
            AdProvider provider,
            AdEngineConfigRequest request,
            String updatedBy
    ) {
        AdEngineConfig config = adEngineConfigRepository
                .findByOrganizationIdAndProvider(organizationId, provider)
                .orElseGet(() -> AdEngineConfig.builder()
                        .organizationId(organizationId)
                        .provider(provider)
                        .build());

        if (request.enabled() != null) {
            config.setEnabled(request.enabled());
        }
        config.setAccountId(request.accountId());
        config.setBusinessOrManagerId(request.businessOrManagerId());
        config.setPixelOrConversionId(request.pixelOrConversionId());
        config.setWebhookUrl(request.webhookUrl());
        if (request.syncIntervalMinutes() != null) {
            config.setSyncIntervalMinutes(request.syncIntervalMinutes());
        }
        config.setExtraConfigJson(request.extraConfigJson());
        config.setUpdatedBy(updatedBy);

        AdEngineConfig saved = adEngineConfigRepository.save(config);
        return buildAdEngineResponse(organizationId, provider, saved);
    }

    // ── Google & Meta Failure Queries ─────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<FailureQueryResponse> listFailureQueries(
            UUID organizationId,
            AdProvider provider,
            FailureStatus status
    ) {
        List<IntegrationFailureQuery> rows;
        if (provider != null) {
            rows = failureQueryRepository.findByOrganizationIdAndProviderOrderByCreatedAtDesc(organizationId, provider);
        } else if (status != null) {
            rows = failureQueryRepository.findByOrganizationIdAndStatusOrderByCreatedAtDesc(organizationId, status);
        } else {
            rows = failureQueryRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);
        }
        return rows.stream().map(AdminService::toFailureQueryResponse).toList();
    }

    @Transactional
    public FailureQueryResponse createFailureQuery(UUID organizationId, FailureQueryRequest request) {
        IntegrationFailureQuery query = IntegrationFailureQuery.builder()
                .organizationId(organizationId)
                .provider(request.provider())
                .title(request.title().trim())
                .errorCode(request.errorCode())
                .description(request.description().trim())
                .reportedByUserId(request.reportedByUserId())
                .reportedByName(request.reportedByName())
                .severity(request.severity() != null ? request.severity() : FailureSeverity.MEDIUM)
                .status(FailureStatus.OPEN)
                .build();
        return toFailureQueryResponse(failureQueryRepository.save(query));
    }

    @Transactional
    public FailureQueryResponse updateFailureQueryStatus(
            UUID organizationId,
            UUID queryId,
            FailureQueryStatusRequest request,
            String resolvedBy
    ) {
        IntegrationFailureQuery query = failureQueryRepository.findByIdAndOrganizationId(queryId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Failure query not found: " + queryId));
        query.setStatus(request.status());
        if (request.resolutionNotes() != null) {
            query.setResolutionNotes(request.resolutionNotes());
        }
        if (request.status() == FailureStatus.RESOLVED) {
            query.setResolvedBy(resolvedBy);
            query.setResolvedAt(Instant.now());
        } else {
            query.setResolvedBy(null);
            query.setResolvedAt(null);
        }
        return toFailureQueryResponse(failureQueryRepository.save(query));
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private CrmRole resolveRole(UUID organizationId, UUID roleId) {
        if (roleId == null) {
            return null;
        }
        return roleRepository.findByIdAndOrganizationId(roleId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleId));
    }

    private Set<CrmPermission> resolvePermissions(Set<String> permissionCodes) {
        if (permissionCodes == null || permissionCodes.isEmpty()) {
            return new HashSet<>();
        }
        Set<CrmPermission> result = new HashSet<>();
        for (String code : permissionCodes) {
            permissionRepository.findByCode(code).ifPresent(result::add);
        }
        return result;
    }

    private AdEngineConfigResponse buildAdEngineResponse(
            UUID organizationId,
            AdProvider provider,
            AdEngineConfig config
    ) {
        MarketingProvider mp = provider == AdProvider.GOOGLE ? MarketingProvider.GOOGLE : MarketingProvider.META;
        MarketingOAuthIntegration oauth = oauthIntegrationRepository
                .findByOrganizationIdAndProvider(organizationId, mp)
                .orElse(null);

        String oauthStatus = oauth != null && oauth.getStatus() != null
                ? oauth.getStatus().name()
                : "DISCONNECTED";
        String connectedEmail = oauth != null ? oauth.getExternalAccountEmail() : null;

        if (config == null) {
            return new AdEngineConfigResponse(
                    null, provider, false, null, null, null, null, 240, null,
                    oauthStatus, connectedEmail, null, null
            );
        }

        return new AdEngineConfigResponse(
                config.getId(),
                config.getProvider(),
                config.isEnabled(),
                config.getAccountId(),
                config.getBusinessOrManagerId(),
                config.getPixelOrConversionId(),
                config.getWebhookUrl(),
                config.getSyncIntervalMinutes(),
                config.getExtraConfigJson(),
                oauthStatus,
                connectedEmail,
                config.getUpdatedBy(),
                config.getUpdatedAt()
        );
    }

    private List<CrmRole> seedDefaultRoles(UUID organizationId) {
        List<CrmPermission> allPermissions = permissionRepository.findAll();
        Map<String, CrmPermission> byCode = allPermissions.stream()
                .collect(Collectors.toMap(CrmPermission::getCode, p -> p));

        CrmRole admin = CrmRole.builder()
                .organizationId(organizationId)
                .code("ADMIN")
                .name("Admin")
                .department(DepartmentType.ADMIN)
                .description("Full access to configuration, users, roles, permissions, and failure queries")
                .systemRole(true)
                .active(true)
                .permissions(new HashSet<>(allPermissions))
                .build();

        CrmRole manager = CrmRole.builder()
                .organizationId(organizationId)
                .code("MANAGER")
                .name("Manager")
                .department(DepartmentType.MANAGER)
                .description("Workflow assignment, overall sales dashboard, funnel analytics, and content approvals")
                .systemRole(true)
                .active(true)
                .permissions(pickPermissions(byCode,
                        "manager.workflow.assign", "manager.dashboard.view",
                        "manager.content.approve", "manager.leads.monitor"))
                .build();

        CrmRole serviceDesk = CrmRole.builder()
                .organizationId(organizationId)
                .code("SERVICE_DESK")
                .name("Service Desk")
                .department(DepartmentType.SERVICE_DESK)
                .description("Assigned leads, enquiry & service additions, appointments, follow-ups, and conversions")
                .systemRole(true)
                .active(true)
                .permissions(pickPermissions(byCode,
                        "service_desk.leads.view", "service_desk.leads.manage",
                        "service_desk.appointments.manage"))
                .build();

        CrmRole contentMarketing = CrmRole.builder()
                .organizationId(organizationId)
                .code("CONTENT_MARKETING")
                .name("Content Manager & Marketing")
                .department(DepartmentType.CONTENT_MANAGER)
                .description("Google, Instagram, WhatsApp & blog content management and failure query reporting")
                .systemRole(true)
                .active(true)
                .permissions(pickPermissions(byCode,
                        "marketing.campaigns.manage", "marketing.content.manage",
                        "marketing.failure_queries.report"))
                .build();

        return roleRepository.saveAll(List.of(admin, manager, serviceDesk, contentMarketing));
    }

    private static Set<CrmPermission> pickPermissions(Map<String, CrmPermission> byCode, String... codes) {
        Set<CrmPermission> set = new HashSet<>();
        for (String code : codes) {
            CrmPermission p = byCode.get(code);
            if (p != null) {
                set.add(p);
            }
        }
        return set;
    }
}
