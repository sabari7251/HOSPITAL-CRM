package com.example.hospitalcrmbackend.marketing.integrations.meta;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.UUID;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class MetaControllerSecurityAndValidationTest {

    @Autowired
    private WebApplicationContext webApplicationContext;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();
    }

    @Test
    void leadFormsEndpointRequiresOrganizationAuthentication() throws Exception {
        mockMvc.perform(get("/api/integrations/meta/lead-forms"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void leadFormCreationValidatesRequiredFields() throws Exception {
        UUID orgId = UUID.randomUUID();
        mockMvc.perform(post("/api/integrations/meta/lead-forms")
                        .header("X-Organization-Id", orgId.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"","fields":[],"privacyPolicyUrl":""}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.fields").exists())
                .andExpect(jsonPath("$.fieldErrors.privacyPolicyUrl").exists());
    }

    @Test
    void metaWebhookRejectsMissingSignatureWithoutAuthHeader() throws Exception {
        mockMvc.perform(post("/api/webhooks/meta")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"object\":\"page\"}"))
                .andExpect(status().isUnauthorized());
    }
}
