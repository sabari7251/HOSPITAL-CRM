package com.example.hospitalcrmbackend.admin.dto;

import com.example.hospitalcrmbackend.admin.entity.DepartmentType;
import com.example.hospitalcrmbackend.admin.entity.UserStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String fullName,
        String email,
        String phone,
        DepartmentType department,
        UUID roleId,
        String roleCode,
        String roleName,
        UserStatus status,
        List<String> permissionCodes,
        Instant createdAt,
        Instant updatedAt
) {}
