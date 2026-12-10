package com.example.hospitalcrmbackend.marketing.integrations.meta.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "meta")
@Getter @Setter
public class MetaProperties {
    private String appId;
    private String appSecret;
    private String redirectUri = "http://localhost:8080/api/integrations/meta/oauth/callback";
    private String graphApiVersion;
    private String webhookVerifyToken;
    private String tokenEncryptionKey;
    private String graphBaseUrl = "https://graph.facebook.com";
    private String permissions = "ads_management,ads_read,business_management,pages_show_list,pages_read_engagement,instagram_basic,leads_retrieval";
}
