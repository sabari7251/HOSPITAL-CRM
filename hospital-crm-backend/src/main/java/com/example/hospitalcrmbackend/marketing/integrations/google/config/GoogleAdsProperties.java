package com.example.hospitalcrmbackend.marketing.integrations.google.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "google.ads")
@Getter
@Setter
public class GoogleAdsProperties {

    private String developerToken;
    private String clientId;
    private String clientSecret;
    private String redirectUri = "http://localhost:8080/api/v1/marketing/oauth/google/callback";
    private String loginCustomerId;
    private String apiVersion = "v26";
    private String tokenEncryptionKey;
    private String oauthScope = "https://www.googleapis.com/auth/adwords";
    private String authorizationEndpoint = "https://accounts.google.com/o/oauth2/v2/auth";
    private String tokenEndpoint = "https://oauth2.googleapis.com/token";
    private String revokeEndpoint = "https://oauth2.googleapis.com/revoke";
}
