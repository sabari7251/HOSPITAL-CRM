package com.example.hospitalcrmbackend.admin.dto;

import jakarta.validation.constraints.NotNull;

import java.util.Set;

public record RolePermissionsUpdateRequest(
        @NotNull Set<String> permissionCodes
) {}
