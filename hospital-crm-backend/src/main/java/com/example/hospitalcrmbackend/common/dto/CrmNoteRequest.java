package com.example.hospitalcrmbackend.common.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CrmNoteRequest(
        @NotBlank String body,
        @Size(max = 32) String channel,
        @Size(max = 150) String authorName
) {}
