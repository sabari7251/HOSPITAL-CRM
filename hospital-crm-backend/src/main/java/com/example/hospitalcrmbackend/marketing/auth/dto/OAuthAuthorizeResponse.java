package com.example.hospitalcrmbackend.marketing.auth.dto;

import java.time.Instant;

public record OAuthAuthorizeResponse(
        String provider,
        String authorizationUrl,
        String state,
        Instant expiresAt
) {
}
