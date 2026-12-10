package com.example.hospitalcrmbackend.marketing.integrations.meta.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record CreateMetaLeadFormRequest(
        @NotBlank @Size(max = 255) String name,
        UUID metaCampaignId,
        @NotEmpty List<@NotBlank String> fields,
        @Size(max = 5) List<@NotBlank String> customQuestions,
        @NotBlank @Size(max = 2048) String privacyPolicyUrl,
        @Size(max = 120) String privacyPolicyLinkText,
        @Size(max = 2048) String followUpActionUrl,
        @Size(max = 32) String locale
) {
}
