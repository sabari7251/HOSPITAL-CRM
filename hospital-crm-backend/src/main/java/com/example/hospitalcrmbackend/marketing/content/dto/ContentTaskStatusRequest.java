package com.example.hospitalcrmbackend.marketing.content.dto;

import jakarta.validation.constraints.NotBlank;

public record ContentTaskStatusRequest(@NotBlank String status) {}
