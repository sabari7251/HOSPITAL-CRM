package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.auth.OAuthStateService;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthAuthorizeResponse;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthCallbackResponse;
import com.example.hospitalcrmbackend.marketing.auth.dto.OAuthStatusResponse;
import com.example.hospitalcrmbackend.marketing.auth.entity.*;
import com.example.hospitalcrmbackend.marketing.auth.repository.MarketingOAuthIntegrationRepository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaSelectAccountRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaSelectedAccount;
import com.example.hospitalcrmbackend.marketing.integrations.meta.repository.MetaSelectedAccountRepository;
import com.example.hospitalcrmbackend.marketing.reporting.config.ReportingMetricsProperties;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.Instant;
import java.util.UUID;

@Service
public class MetaIntegrationService {
    private final MetaProperties properties;
    private final OAuthStateService stateService;
    private final MarketingOAuthIntegrationRepository integrations;
    private final MetaSelectedAccountRepository selectedAccounts;
    private final MetaTokenCrypto crypto;
    private final RestClient http;
    private final ObjectMapper mapper = new ObjectMapper();

    @Autowired
    public MetaIntegrationService(MetaProperties properties, OAuthStateService stateService,
                                 MarketingOAuthIntegrationRepository integrations,
                                 MetaSelectedAccountRepository selectedAccounts,
                                 MetaTokenCrypto crypto, RestClient.Builder restClientBuilder) {
        this.properties=properties; this.stateService=stateService; this.integrations=integrations;
        this.selectedAccounts=selectedAccounts; this.crypto=crypto; this.http=restClientBuilder.build();
    }

    @Transactional
    public OAuthAuthorizeResponse connect(UUID organizationId, String userId) {
        validateConfig();
        OAuthStateToken state = stateService.createState(organizationId, MarketingProvider.META, null, userId);
        String url = authorizationUrl(properties.getAppId(), version(), properties.getRedirectUri(), properties.getPermissions(), state.getStateToken());
        return new OAuthAuthorizeResponse("META", url, state.getStateToken(), state.getExpiresAt());
    }

    @Transactional
    public OAuthCallbackResponse callback(String code, String state, String oauthError) {
        if (!StringUtils.hasText(state) || (!StringUtils.hasText(oauthError) && !StringUtils.hasText(code))) throw error(HttpStatus.BAD_REQUEST,"INVALID_OAUTH_CALLBACK","OAuth state and either code or authorization error are required.");
        validateConfig();
        OAuthStateToken stateData = stateService.validateAndConsume(state, MarketingProvider.META);
        if (StringUtils.hasText(oauthError)) throw error(HttpStatus.BAD_REQUEST,"META_OAUTH_DENIED","Meta authorization was denied.");
        JsonNode shortToken = graphGet("oauth/access_token", null, "client_id",properties.getAppId(),"client_secret",properties.getAppSecret(),"redirect_uri",properties.getRedirectUri(),"code",code);
        String token = text(shortToken,"access_token");
        if (!StringUtils.hasText(token)) throw error(HttpStatus.BAD_GATEWAY,"META_TOKEN_EXCHANGE_FAILED","Meta returned no access token.");
        JsonNode longToken = graphGet("oauth/access_token", null,"grant_type","fb_exchange_token","client_id",properties.getAppId(),"client_secret",properties.getAppSecret(),"fb_exchange_token",token);
        if (StringUtils.hasText(text(longToken,"access_token"))) token=text(longToken,"access_token");
        long seconds = longToken.path("expires_in").asLong(shortToken.path("expires_in").asLong(0));
        JsonNode me = graphGet("me",token,"fields","id,name,email");
        Instant now=Instant.now();
        MarketingOAuthIntegration row=integrations.findByOrganizationIdAndProvider(stateData.getOrganizationId(),MarketingProvider.META)
                .orElseGet(()->MarketingOAuthIntegration.builder().organizationId(stateData.getOrganizationId()).provider(MarketingProvider.META).build());
        row.setEncryptedAccessToken(crypto.encrypt(token)); row.setEncryptedRefreshToken(null);
        row.setTokenExpiresAt(seconds>0?now.plusSeconds(seconds):null); row.setScopes(properties.getPermissions());
        row.setExternalAccountEmail(text(me,"email")!=null?text(me,"email"):text(me,"name")); row.setStatus(OAuthIntegrationStatus.CONNECTED);
        row.setConnectedAt(now); row.setDisconnectedAt(null); row=integrations.save(row);
        return new OAuthCallbackResponse(row.getId(),row.getOrganizationId(),"META",row.getStatus(),now,row.getScopes(),stateData.getRedirectAfter());
    }

    @Transactional(readOnly=true)
    public OAuthStatusResponse status(UUID org){return integrations.findByOrganizationIdAndProvider(org,MarketingProvider.META).map(this::status)
            .orElseGet(()->new OAuthStatusResponse(null,org,"META",OAuthIntegrationStatus.DISCONNECTED,false,null,null,null,null));}

    @Transactional
    public OAuthStatusResponse disconnect(UUID org){
        MarketingOAuthIntegration row=integrations.findByOrganizationIdAndProvider(org,MarketingProvider.META).orElseThrow(()->new ResourceNotFoundException("Meta integration not found."));
        try { graphDelete("me/permissions",crypto.decrypt(row.getEncryptedAccessToken())); } catch (RuntimeException ignored) { /* local disconnect is authoritative */ }
        row.setStatus(OAuthIntegrationStatus.DISCONNECTED); row.setEncryptedAccessToken(null); row.setEncryptedRefreshToken(null); row.setTokenExpiresAt(null); row.setDisconnectedAt(Instant.now());
        selectedAccounts.deleteByOrganizationId(org); return status(integrations.save(row));
    }

    public JsonNode businesses(UUID org){return graphGet("me/businesses",access(org),"fields","id,name");}
    public JsonNode adAccounts(UUID org){return graphGet("me/adaccounts",access(org),"fields","id,account_id,name,currency,timezone_name,account_status,business");}
    public JsonNode pages(UUID org){return graphGet("me/accounts",access(org),"fields","id,name,category,instagram_business_account{id,username},connected_instagram_account{id,username}");}
    public JsonNode instagramAccounts(UUID org){return graphGet("me/accounts",access(org),"fields","id,name,instagram_business_account{id,username},connected_instagram_account{id,username}");}

    public String pageAccessToken(UUID org, String pageId) {
        String userToken = access(org);
        JsonNode page = graphGet(pageId, userToken, "fields", "id,access_token");
        String pageToken = text(page, "access_token");
        return StringUtils.hasText(pageToken) ? pageToken : userToken;
    }

    public boolean subscribePageToLeadgen(UUID org) {
        MetaSelectedAccount selected = selectedAccounts.findByOrganizationId(org)
                .orElseThrow(() -> error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_NOT_SELECTED", "Select a Meta ad account and Page in integration settings first."));
        if (!StringUtils.hasText(selected.getPageId())) {
            throw error(HttpStatus.PRECONDITION_FAILED, "META_PAGE_NOT_SELECTED", "Select a Facebook Page in integration settings first.");
        }
        return subscribePageToLeadgen(org, selected.getPageId());
    }

    public boolean subscribePageToLeadgen(UUID org, String pageId) {
        String pageToken = pageAccessToken(org, pageId);
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("subscribed_fields", "leadgen");
        form.add("access_token", pageToken);
        String url = UriComponentsBuilder.fromUriString(properties.getGraphBaseUrl() + "/" + version() + "/" + pageId + "/subscribed_apps").build().toUriString();
        try {
            String raw = http.post().uri(url).contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(String.class);
            JsonNode result = StringUtils.hasText(raw) ? mapper.readTree(raw) : null;
            return result != null && result.path("success").asBoolean(false);
        } catch (RestClientResponseException ex) {
            throw error(HttpStatus.BAD_GATEWAY, "META_WEBHOOK_SUBSCRIBE_ERROR", "Meta rejected Page webhook subscription (HTTP " + ex.getStatusCode().value() + "): " + ex.getResponseBodyAsString());
        }
    }

    public JsonNode campaignInsights(UUID org, java.time.LocalDate from, java.time.LocalDate to, String after) {
        MetaSelectedAccount selected=selectedAccounts.findByOrganizationId(org)
                .orElseThrow(()->error(HttpStatus.PRECONDITION_FAILED,"META_ACCOUNT_NOT_SELECTED","No Meta ad account is selected for this organization."));
        String accountId=selected.getAdAccountId().startsWith("act_")?selected.getAdAccountId():"act_"+selected.getAdAccountId();
        String range="{\"since\":\""+from+"\",\"until\":\""+to+"\"}";
        if(StringUtils.hasText(after)) return graphGet(accountId+"/insights",access(org),"fields","campaign_id,campaign_name,date_start,impressions,reach,clicks,inline_link_clicks,spend,conversions,ctr,cpc,cpm,frequency","level","campaign","time_increment","1","time_range",range,"limit","500","after",after);
        return graphGet(accountId+"/insights",access(org),"fields","campaign_id,campaign_name,date_start,impressions,reach,clicks,inline_link_clicks,spend,conversions,ctr,cpc,cpm,frequency","level","campaign","time_increment","1","time_range",range,"limit","500");
    }

    public JsonNode campaignInsights(UUID org, java.time.LocalDate from, java.time.LocalDate to, String after,
                                     ReportingMetricsProperties.MetaReportingConfig config) {
        MetaSelectedAccount selected = selectedAccounts.findByOrganizationId(org)
                .orElseThrow(() -> error(HttpStatus.PRECONDITION_FAILED, "META_ACCOUNT_NOT_SELECTED", "No Meta ad account is selected for this organization."));
        String accountId = selected.getAdAccountId().startsWith("act_") ? selected.getAdAccountId() : "act_" + selected.getAdAccountId();
        String range = "{\"since\":\"" + from + "\",\"until\":\"" + to + "\"}";
        String fields = String.join(",", config.getFields());
        String limit = String.valueOf(config.getLimit());
        if (StringUtils.hasText(after)) {
            return graphGet(accountId + "/insights", access(org),
                    "fields", fields, "level", config.getLevel(),
                    "time_increment", config.getTimeIncrement(), "time_range", range,
                    "limit", limit, "after", after);
        }
        return graphGet(accountId + "/insights", access(org),
                "fields", fields, "level", config.getLevel(),
                "time_increment", config.getTimeIncrement(), "time_range", range,
                "limit", limit);
    }

    @Transactional
    public MetaSelectedAccount select(UUID org, MetaSelectAccountRequest req){
        MarketingOAuthIntegration connection=connected(org);
        String currencyCode=null;
        boolean exists=false; for(JsonNode account:adAccounts(org).path("data")) if(req.adAccountId().equals(text(account,"id")) || req.adAccountId().equals(text(account,"account_id"))) {exists=true;currencyCode=text(account,"currency");}
        if(!exists) throw error(HttpStatus.BAD_REQUEST,"META_ACCOUNT_NOT_ACCESSIBLE","The selected ad account is not accessible to this Meta connection.");
        if(StringUtils.hasText(req.pageId()) || StringUtils.hasText(req.instagramAccountId())) {
            boolean pageFound=false, instagramFound=!StringUtils.hasText(req.instagramAccountId());
            for(JsonNode page:pages(org).path("data")) if(req.pageId()!=null && req.pageId().equals(text(page,"id"))) {
                pageFound=true;
                JsonNode ig=page.path("instagram_business_account"); if(!ig.isMissingNode() && req.instagramAccountId()!=null && req.instagramAccountId().equals(text(ig,"id"))) instagramFound=true;
                JsonNode connected=page.path("connected_instagram_account"); if(!connected.isMissingNode() && req.instagramAccountId()!=null && req.instagramAccountId().equals(text(connected,"id"))) instagramFound=true;
            }
            if(!pageFound || !instagramFound) throw error(HttpStatus.BAD_REQUEST,"META_PAGE_OR_INSTAGRAM_NOT_ACCESSIBLE","The selected Page and Instagram account must be accessible and associated.");
        }
        selectedAccounts.deleteByOrganizationId(org);
        return selectedAccounts.save(new MetaSelectedAccount(org,connection.getId(),req.adAccountId(),req.pageId(),req.instagramAccountId(),currencyCode));
    }

    @Transactional
    public String access(UUID org){MarketingOAuthIntegration row=connected(org);
        if(row.getTokenExpiresAt()!=null && row.getTokenExpiresAt().isBefore(Instant.now())) {row.setStatus(OAuthIntegrationStatus.EXPIRED); integrations.save(row); throw error(HttpStatus.UNAUTHORIZED,"META_TOKEN_EXPIRED","Meta access token expired; reconnect the integration.");}
        if(row.getTokenExpiresAt()!=null && row.getTokenExpiresAt().isBefore(Instant.now().plusSeconds(7*24*60*60L))) {
            validateConfig();
            String prior=crypto.decrypt(row.getEncryptedAccessToken());
            try {
                JsonNode renewed=graphGet("oauth/access_token",null,"grant_type","fb_exchange_token","client_id",properties.getAppId(),"client_secret",properties.getAppSecret(),"fb_exchange_token",prior);
                String token=text(renewed,"access_token"); long seconds=renewed.path("expires_in").asLong(0);
                if(StringUtils.hasText(token) && seconds>0){row.setEncryptedAccessToken(crypto.encrypt(token));row.setTokenExpiresAt(Instant.now().plusSeconds(seconds));integrations.save(row);return token;}
            } catch (RuntimeException ignored) { /* retain the current token until its actual expiry */ }
        }
        return crypto.decrypt(row.getEncryptedAccessToken()); }
    private MarketingOAuthIntegration connected(UUID org){return integrations.findByOrganizationIdAndProvider(org,MarketingProvider.META)
            .filter(i->i.getStatus()==OAuthIntegrationStatus.CONNECTED).orElseThrow(()->error(HttpStatus.PRECONDITION_FAILED,"META_NOT_CONNECTED","Meta is not connected for this organization."));}
    private OAuthStatusResponse status(MarketingOAuthIntegration i){return new OAuthStatusResponse(i.getId(),i.getOrganizationId(),"META",i.getStatus(),i.getStatus()==OAuthIntegrationStatus.CONNECTED,i.getTokenExpiresAt(),i.getScopes(),i.getConnectedAt(),i.getDisconnectedAt());}
    private JsonNode graphGet(String path,String token,String... pairs){UriComponentsBuilder b=UriComponentsBuilder.fromUriString(properties.getGraphBaseUrl()+"/"+version()+"/"+path); if(token!=null)b.queryParam("access_token",token); for(int i=0;i+1<pairs.length;i+=2)b.queryParam(pairs[i],pairs[i+1]); return exchangeGet(b.build().encode().toUri());}
    private JsonNode exchangeGet(java.net.URI uri){
        try{
            String raw = http.get().uri(uri).retrieve().body(String.class);
            return StringUtils.hasText(raw) ? mapper.readTree(raw) : mapper.createObjectNode();
        }catch(RestClientResponseException ex){
            throw error(HttpStatus.BAD_GATEWAY,"META_API_ERROR","Meta API request failed with HTTP "+ex.getStatusCode().value()+": "+ex.getResponseBodyAsString());
        }
    }
    private void graphDelete(String path,String token){http.method(org.springframework.http.HttpMethod.DELETE).uri(properties.getGraphBaseUrl()+"/"+version()+"/"+path+"?access_token="+token).retrieve().toBodilessEntity();}
    private String version(){String v=properties.getGraphApiVersion(); if(!StringUtils.hasText(v))throw error(HttpStatus.INTERNAL_SERVER_ERROR,"META_VERSION_MISSING","META_GRAPH_API_VERSION is not configured."); return v.startsWith("v")?v:"v"+v;}
    private void validateConfig(){if(!StringUtils.hasText(properties.getAppId())||!StringUtils.hasText(properties.getAppSecret())||!StringUtils.hasText(properties.getRedirectUri()))throw error(HttpStatus.INTERNAL_SERVER_ERROR,"META_OAUTH_NOT_CONFIGURED","Meta app ID, secret and redirect URI must be configured."); version();}
    private String text(JsonNode n,String key){return n.path(key).isMissingNode()||n.path(key).isNull()?null:n.path(key).asText();}
    static String authorizationUrl(String appId,String version,String redirectUri,String permissions,String state){
        return UriComponentsBuilder.fromUriString("https://www.facebook.com/"+version+"/dialog/oauth")
                .queryParam("client_id",appId).queryParam("redirect_uri",redirectUri).queryParam("response_type","code")
                .queryParam("scope",permissions).queryParam("state",state).build().encode().toUriString();
    }
    private GoogleAdsIntegrationException error(HttpStatus s,String code,String msg){return new GoogleAdsIntegrationException(s,code,msg);}
}
