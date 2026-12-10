package com.example.hospitalcrmbackend.contacts.dto;

import com.example.hospitalcrmbackend.contacts.entity.LifecycleStage;
import jakarta.validation.constraints.NotNull;

public record ContactLifecycleRequest(@NotNull LifecycleStage lifecycleStage) {}
