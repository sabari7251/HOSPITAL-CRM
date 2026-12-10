package com.example.hospitalcrmbackend.admin.dto;

import com.example.hospitalcrmbackend.admin.entity.FailureStatus;
import jakarta.validation.constraints.NotNull;

public record FailureQueryStatusRequest(
        @NotNull FailureStatus status,
        String resolutionNotes
) {}
