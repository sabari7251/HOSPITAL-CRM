package com.example.hospitalcrmbackend.admin.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record UserRoleAssignRequest(
        @NotNull UUID roleId
) {}
