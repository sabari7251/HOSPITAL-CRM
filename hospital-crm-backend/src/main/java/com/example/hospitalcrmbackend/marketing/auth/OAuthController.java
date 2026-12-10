package com.example.hospitalcrmbackend.marketing.auth;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthAuthorizeResponse;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthCallbackResponse;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthStatusResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.GoogleOAuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/marketing/oauth/google")
@RequiredArgsConstructor
public class OAuthController {

    private final GoogleOAuthService googleOAuthService;
    private final OrganizationContext organizationContext;

    @PostMapping("/authorize")
    public ResponseEntity<OAuthAuthorizeResponse> initiateAuthorization(
            @RequestParam(required = false) String redirectAfter) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(googleOAuthService.initiateAuthorization(organizationId, redirectAfter));
    }

    @GetMapping("/callback")
    public ResponseEntity<OAuthCallbackResponse> handleCallback(
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(name = "error", required = false) String oauthError) {
        return ResponseEntity.ok(googleOAuthService.handleCallback(code, state, oauthError));
    }

    @PostMapping("/refresh")
    public ResponseEntity<OAuthStatusResponse> refreshToken() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(googleOAuthService.refreshTokens(organizationId));
    }

    @DeleteMapping("/disconnect")
    public ResponseEntity<OAuthStatusResponse> disconnect() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(googleOAuthService.disconnect(organizationId));
    }

    @GetMapping("/status")
    public ResponseEntity<OAuthStatusResponse> getStatus() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(googleOAuthService.getStatus(organizationId));
    }
}
