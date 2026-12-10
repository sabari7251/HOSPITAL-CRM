package com.example.hospitalcrmbackend.marketing.integrations.google.validator;

import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AddKeywordsRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.AddLocationCriteriaRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class TargetingValidator {

    private static final int MAX_KEYWORD_WORDS = 10;

    public void validateLocations(AddLocationCriteriaRequest request) {
        if (request == null || request.locations() == null || request.locations().isEmpty()) {
            throw new IllegalArgumentException("At least one location target is required.");
        }
        for (AddLocationCriteriaRequest.LocationTargetItem item : request.locations()) {
            if (item.geoTargetConstantId() == null || item.geoTargetConstantId() <= 0) {
                throw new IllegalArgumentException("geoTargetConstantId must be a positive Google geo target constant ID.");
            }
        }
    }

    public void validateKeywords(AddKeywordsRequest request) {
        if (request == null || request.keywords() == null || request.keywords().isEmpty()) {
            throw new IllegalArgumentException("At least one keyword is required.");
        }
        for (AddKeywordsRequest.KeywordItem item : request.keywords()) {
            if (!StringUtils.hasText(item.text())) {
                throw new IllegalArgumentException("Keyword text must not be blank.");
            }
            String trimmed = item.text().trim();
            if (trimmed.length() > 80) {
                throw new IllegalArgumentException("Keyword text exceeds 80 characters: " + trimmed);
            }
            int wordCount = trimmed.split("\\s+").length;
            if (wordCount > MAX_KEYWORD_WORDS) {
                throw new IllegalArgumentException("Keyword text cannot exceed 10 words: " + trimmed);
            }
            if (!"BROAD".equals(item.matchType()) && !"PHRASE".equals(item.matchType()) && !"EXACT".equals(item.matchType())) {
                throw new IllegalArgumentException("Unsupported keyword matchType: " + item.matchType());
            }
        }
    }
}
