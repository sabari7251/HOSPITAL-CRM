package com.example.hospitalcrmbackend.auth;

import com.example.hospitalcrmbackend.admin.entity.*;
import com.example.hospitalcrmbackend.admin.repository.CrmRoleRepository;
import com.example.hospitalcrmbackend.admin.repository.CrmUserRepository;
import com.example.hospitalcrmbackend.admin.service.AdminService;
import com.example.hospitalcrmbackend.admin.service.RoleProfileProvisioningService;
import com.example.hospitalcrmbackend.auth.dto.AuthResponse;
import com.example.hospitalcrmbackend.auth.dto.LoginRequest;
import com.example.hospitalcrmbackend.auth.dto.RegisterAdminRequest;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.common.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final UUID DEFAULT_ORG_ID = UUID.fromString("550e8400-e29b-41d4-a716-446655440000");

    private final CrmUserRepository userRepository;
    private final CrmRoleRepository roleRepository;
    private final AdminService adminService;
    private final RoleProfileProvisioningService profileProvisioningService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        CrmUser user = (request.organizationId() != null
                ? userRepository.findByOrganizationIdAndEmailIgnoreCase(request.organizationId(), email)
                : userRepository.findFirstByEmailIgnoreCase(email))
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BadCredentialsException("User account is inactive.");
        }
        if (!StringUtils.hasText(user.getPasswordHash())
                || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        List<String> allowedPages = resolveAllowedPages(user);
        String token = jwtService.generateToken(user, allowedPages);
        return new AuthResponse(token, "Bearer", toUserDto(user, allowedPages));
    }

    @Transactional
    public AuthResponse registerAdmin(RegisterAdminRequest request) {
        UUID orgId = request.organizationId() != null ? request.organizationId() : DEFAULT_ORG_ID;
        long existingAdmins = userRepository.countByOrganizationIdAndDepartment(orgId, DepartmentType.ADMIN);
        if (existingAdmins > 0) {
            var auth = SecurityContextHolder.getContext().getAuthentication();
            boolean isAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
            if (!isAdmin) {
                throw new AccessDeniedException("Only an existing Admin can register a new Admin.");
            }
        }

        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByOrganizationIdAndEmailIgnoreCase(orgId, email)) {
            throw new IllegalArgumentException("User with email '" + email + "' already exists.");
        }

        if (roleRepository.findByOrganizationIdOrderByNameAsc(orgId).isEmpty()) {
            adminService.listRoles(orgId);
        }
        CrmRole adminRole = roleRepository.findByOrganizationIdAndCode(orgId, "ADMIN")
                .orElse(null);

        CrmUser user = userRepository.save(CrmUser.builder()
                .organizationId(orgId)
                .fullName(request.fullName().trim())
                .email(email)
                .phone(request.phone() != null ? request.phone().trim() : null)
                .passwordHash(passwordEncoder.encode(request.password()))
                .department(DepartmentType.ADMIN)
                .role(adminRole)
                .status(UserStatus.ACTIVE)
                .lastLoginAt(Instant.now())
                .build());

        profileProvisioningService.ensureProfileForUser(user, null, null, null, null);
        List<String> allowedPages = resolveAllowedPages(user);
        String token = jwtService.generateToken(user, allowedPages);
        return new AuthResponse(token, "Bearer", toUserDto(user, allowedPages));
    }

    @Transactional(readOnly = true)
    public AuthResponse.AuthUserDto me(UUID organizationId, String userIdStr) {
        UUID userId = UUID.fromString(userIdStr);
        CrmUser user = userRepository.findByIdAndOrganizationId(userId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
        return toUserDto(user, resolveAllowedPages(user));
    }

    @Transactional(readOnly = true)
    public boolean adminExists(UUID organizationId) {
        UUID orgId = organizationId != null ? organizationId : DEFAULT_ORG_ID;
        return userRepository.countByOrganizationIdAndDepartment(orgId, DepartmentType.ADMIN) > 0;
    }

    private List<String> resolveAllowedPages(CrmUser user) {
        if (user.getRole() != null && !user.getRole().getPermissions().isEmpty()) {
            return user.getRole().getPermissions().stream()
                    .map(CrmPermission::getCode)
                    .sorted()
                    .toList();
        }
        return switch (user.getDepartment()) {
            case ADMIN -> List.of("dashboard", "leads", "contacts", "appointments", "activities", "tasks",
                    "campaigns", "marketing-metrics", "manager-workflow", "content-tasks", "admin", "settings");
            case MANAGER -> List.of("dashboard", "leads", "contacts", "campaigns", "marketing-metrics",
                    "manager-workflow", "reports");
            case SERVICE_DESK -> List.of("dashboard", "leads", "contacts", "appointments", "activities", "tasks");
            case CONTENT_MANAGER -> List.of("dashboard", "content-tasks", "campaigns", "marketing-metrics");
        };
    }

    private AuthResponse.AuthUserDto toUserDto(CrmUser user, List<String> allowedPages) {
        CrmRole role = user.getRole();
        return new AuthResponse.AuthUserDto(
                user.getId(),
                user.getOrganizationId(),
                user.getFullName(),
                user.getEmail(),
                user.getDepartment(),
                role != null ? role.getCode() : user.getDepartment().name(),
                role != null ? role.getName() : user.getDepartment().name(),
                allowedPages,
                profileProvisioningService.getProfileSummary(user)
        );
    }
}
