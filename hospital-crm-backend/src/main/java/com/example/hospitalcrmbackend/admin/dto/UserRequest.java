package com.example.hospitalcrmbackend.admin.dto;

import com.example.hospitalcrmbackend.admin.entity.DepartmentType;
import com.example.hospitalcrmbackend.admin.entity.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record UserRequest(
        @NotBlank @Size(max = 150) String fullName,
        @NotBlank @Email @Size(max = 255) String email,
        @Size(max = 32) String phone,
        @NotNull DepartmentType department,
        UUID roleId,
        UserStatus status,
        @Size(min = 6, max = 128) String password,
        String shiftWindow,
        String primaryChannel,
        String specialization,
        String departmentScope
) {}
