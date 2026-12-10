package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.common.security.OrganizationPrincipal;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthAuthorizeResponse;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthCallbackResponse;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthStatusResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaSelectAccountRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaSelectedAccount;
import tools.jackson.databind.JsonNode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController @RequiredArgsConstructor
@RequestMapping("/api/integrations/meta")
public class MetaIntegrationController {
    private final MetaIntegrationService service;
    private final OrganizationContext organizationContext;

    @GetMapping("/connect") public OAuthAuthorizeResponse connect(Authentication auth){
        String user=auth!=null&&auth.getPrincipal() instanceof OrganizationPrincipal p?p.userId():auth==null?null:auth.getName();
        return service.connect(organizationContext.requireOrganizationId(),user);
    }
    @GetMapping("/oauth/callback") public OAuthCallbackResponse callback(@RequestParam(required=false) String code,@RequestParam(required=false) String state,@RequestParam(name="error",required=false) String error){return service.callback(code,state,error);}
    @GetMapping("/status") public OAuthStatusResponse status(){return service.status(organizationContext.requireOrganizationId());}
    @DeleteMapping("/disconnect") public OAuthStatusResponse disconnect(){return service.disconnect(organizationContext.requireOrganizationId());}
    @GetMapping("/businesses") public JsonNode businesses(){return service.businesses(organizationContext.requireOrganizationId());}
    @GetMapping("/ad-accounts") public JsonNode adAccounts(){return service.adAccounts(organizationContext.requireOrganizationId());}
    @GetMapping("/pages") public JsonNode pages(){return service.pages(organizationContext.requireOrganizationId());}
    @GetMapping("/instagram-accounts") public JsonNode instagramAccounts(){return service.instagramAccounts(organizationContext.requireOrganizationId());}
    @PostMapping("/select-account") public ResponseEntity<MetaSelectedAccount> select(@Valid @RequestBody MetaSelectAccountRequest request){return ResponseEntity.ok(service.select(organizationContext.requireOrganizationId(),request));}
    @PostMapping("/pages/subscribe-webhooks") public ResponseEntity<java.util.Map<String,Object>> subscribePageWebhooks(){
        boolean subscribed = service.subscribePageToLeadgen(organizationContext.requireOrganizationId());
        return ResponseEntity.ok(java.util.Map.of("subscribed", subscribed, "field", "leadgen"));
    }
}
