package com.example.hospitalcrmbackend.admin.dto;

import java.util.UUID;

public record PermissionDto(
        UUID id,
        String code,
        String module,
        String name,
        String description
) {}
