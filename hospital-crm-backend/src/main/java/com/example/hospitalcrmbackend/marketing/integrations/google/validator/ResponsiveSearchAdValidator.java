package com.example.hospitalcrmbackend.marketing.integrations.google.validator;

import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateResponsiveSearchAdRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
public class ResponsiveSearchAdValidator {

    private static final int MIN_HEADLINES = 3;
    private static final int MAX_HEADLINES = 15;
    private static final int MAX_HEADLINE_LENGTH = 30;

    private static final int MIN_DESCRIPTIONS = 2;
    private static final int MAX_DESCRIPTIONS = 4;
    private static final int MAX_DESCRIPTION_LENGTH = 90;

    public void validate(CreateResponsiveSearchAdRequest request) {
        validateTextAssets("Headline", request.headlines(), MIN_HEADLINES, MAX_HEADLINES, MAX_HEADLINE_LENGTH);
        validateTextAssets("Description", request.descriptions(), MIN_DESCRIPTIONS, MAX_DESCRIPTIONS, MAX_DESCRIPTION_LENGTH);
        validateFinalUrls(request.finalUrls());
    }

    private void validateTextAssets(String label, List<String> assets, int minCount, int maxCount, int maxLength) {
        if (assets == null || assets.size() < minCount || assets.size() > maxCount) {
            throw new IllegalArgumentException(label + " count must be between " + minCount + " and " + maxCount + ".");
        }
        Set<String> seen = new HashSet<>();
        for (String asset : assets) {
            if (!StringUtils.hasText(asset)) {
                throw new IllegalArgumentException(label + " entries must not be blank.");
            }
            String trimmed = asset.trim();
            if (trimmed.length() > maxLength) {
                throw new IllegalArgumentException(label + " exceeds " + maxLength + " characters: " + trimmed);
            }
            if (!seen.add(trimmed.toLowerCase())) {
                throw new IllegalArgumentException("Duplicate " + label.toLowerCase() + ": " + trimmed);
            }
        }
    }

    private void validateFinalUrls(List<String> finalUrls) {
        if (finalUrls == null || finalUrls.isEmpty()) {
            throw new IllegalArgumentException("At least one finalUrl is required.");
        }
        for (String url : finalUrls) {
            if (!StringUtils.hasText(url)) {
                throw new IllegalArgumentException("finalUrl must not be blank.");
            }
            try {
                URI uri = URI.create(url.trim());
                String scheme = uri.getScheme();
                if ((!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) || !StringUtils.hasText(uri.getHost())) {
                    throw new IllegalArgumentException("Invalid finalUrl: " + url);
                }
            } catch (IllegalArgumentException ex) {
                throw new IllegalArgumentException("Invalid finalUrl: " + url);
            }
        }
    }
}
