package com.example.hospitalcrmbackend.admin.dto;

import com.example.hospitalcrmbackend.admin.entity.DepartmentType;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record RoleResponse(
        UUID id,
        String code,
        String name,
        DepartmentType department,
        String description,
        boolean systemRole,
        boolean active,
        long userCount,
        List<PermissionDto> permissions,
        Instant createdAt,
        Instant updatedAt
) {}
