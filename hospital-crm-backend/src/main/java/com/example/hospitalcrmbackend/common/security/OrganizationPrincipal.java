package com.example.hospitalcrmbackend.common.security;

import java.security.Principal;
import java.util.UUID;

public record OrganizationPrincipal(UUID organizationId, String userId, String role) implements Principal {

    @Override
    public String getName() {
        return userId != null ? userId : organizationId.toString();
    }
}
