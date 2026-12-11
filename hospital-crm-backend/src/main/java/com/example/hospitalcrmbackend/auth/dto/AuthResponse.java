package com.example.hospitalcrmbackend.auth.dto;

import com.example.hospitalcrmbackend.admin.entity.DepartmentType;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public record AuthResponse(
        String accessToken,
        String tokenType,
        AuthUserDto user
) {
    public record AuthUserDto(
            UUID id,
            UUID organizationId,
            String fullName,
            String email,
            DepartmentType department,
            String roleCode,
            String roleName,
            List<String> allowedPages,
            Map<String, Object> profile
    ) {}
}
