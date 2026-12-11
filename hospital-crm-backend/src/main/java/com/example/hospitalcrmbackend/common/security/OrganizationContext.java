package com.example.hospitalcrmbackend.common.security;

import com.example.hospitalcrmbackend.common.exception.UnauthorizedOrganizationAccessException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class OrganizationContext {

    public UUID requireOrganizationId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedOrganizationAccessException("Authentication is required.");
        }
        if (authentication.getPrincipal() instanceof OrganizationPrincipal principal && principal.organizationId() != null) {
            return principal.organizationId();
        }
        throw new UnauthorizedOrganizationAccessException("Organization context is missing from authenticated principal.");
    }

    public String requireUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof OrganizationPrincipal principal && principal.userId() != null) {
            return principal.userId();
        }
        throw new UnauthorizedOrganizationAccessException("User context is missing from authenticated principal.");
    }

    public boolean hasRole(String role) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) return false;
        return authentication.getAuthorities().stream().anyMatch(a -> role.equals(a.getAuthority()));
    }

    public UUID requireUserUuid() {
        return UUID.fromString(requireUserId());
    }

    public void assertSameOrganization(UUID resourceOrganizationId) {
        UUID currentOrgId = requireOrganizationId();
        if (!currentOrgId.equals(resourceOrganizationId)) {
            throw new UnauthorizedOrganizationAccessException("Access denied: resource belongs to another organization.");
        }
    }
}
