package com.example.hospitalcrmbackend.marketing.integrations.meta;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class MetaAuthorizationUrlTest {
    @Test void buildsAuthorizationUrlWithVersionScopesAndState(){
        String url=MetaIntegrationService.authorizationUrl("meta-app","v99.0","https://crm.test/callback","ads_read,leads_retrieval","opaque-state");
        assertThat(url).startsWith("https://www.facebook.com/v99.0/dialog/oauth")
                .contains("client_id=meta-app").contains("scope=ads_read,leads_retrieval").contains("state=opaque-state");
    }
}
