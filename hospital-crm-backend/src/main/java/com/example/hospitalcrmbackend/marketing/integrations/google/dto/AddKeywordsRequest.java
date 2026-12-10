package com.example.hospitalcrmbackend.marketing.integrations.google.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public record AddKeywordsRequest(
        @NotEmpty(message = "keywords list cannot be empty")
        @Valid
        List<KeywordItem> keywords
) {
    public record KeywordItem(
            @NotBlank(message = "keyword text is required")
            @Size(max = 80, message = "keyword text must be at most 80 characters")
            String text,

            @NotBlank(message = "matchType is required")
            @Pattern(regexp = "^(BROAD|PHRASE|EXACT)$", message = "matchType must be BROAD, PHRASE, or EXACT")
            String matchType,

            @Positive(message = "cpcBidMicros must be positive")
            Long cpcBidMicros,

            boolean negative
    ) {
    }
}
