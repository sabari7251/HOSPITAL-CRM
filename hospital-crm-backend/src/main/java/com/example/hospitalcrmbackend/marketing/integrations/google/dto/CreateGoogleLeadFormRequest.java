package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateGoogleLeadFormRequest(
        @NotBlank @Size(max=25) String businessName,
        @NotBlank @Size(max=30) String headline,
        @NotBlank @Size(max=200) String description,
        @NotBlank String callToAction,
        @NotBlank @Size(max=30) String callToActionDescription,
        @NotBlank @Pattern(regexp="https://.+") String privacyPolicyUrl,
        @NotEmpty List<String> fields,
        List<@Size(max=100) String> customQuestions,
        @NotBlank @Size(min=16,max=128) String googleKey) { }
