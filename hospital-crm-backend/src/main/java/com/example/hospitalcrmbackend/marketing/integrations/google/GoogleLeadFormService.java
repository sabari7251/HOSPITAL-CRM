package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.campaigns.entity.MarketingCampaign;
import com.example.hospitalcrmbackend.marketing.campaigns.repository.MarketingCampaignRepository;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateGoogleLeadFormRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.GoogleLeadFormResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsAccountRepository;
import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class GoogleLeadFormService {
    public static final int SCHEMA_VERSION = 1;
    private static final ObjectMapper MAPPER = new ObjectMapper();
    private final MarketingCampaignRepository campaigns;
    private final GoogleAdsAccountRepository accounts;
    private final GoogleAdsService googleAds;
    private final JdbcTemplate jdbc;
    private final String webhookBaseUrl;

    public GoogleLeadFormService(MarketingCampaignRepository campaigns, GoogleAdsAccountRepository accounts,
            GoogleAdsService googleAds, JdbcTemplate jdbc,
            @Value("${google.leads.webhook-base-url:}") String webhookBaseUrl) {
        this.campaigns=campaigns; this.accounts=accounts; this.googleAds=googleAds; this.jdbc=jdbc;
        this.webhookBaseUrl=webhookBaseUrl;
    }

    @Transactional
    public GoogleLeadFormResponse create(UUID orgId, UUID campaignId, CreateGoogleLeadFormRequest req) {
        MarketingCampaign campaign = campaigns.findByIdAndOrganizationId(campaignId,orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found: " + campaignId));
        if(campaign.getProvider()!=MarketingProvider.GOOGLE || !StringUtils.hasText(campaign.getGoogleResourceName()))
            throw new IllegalArgumentException("A Google Ads campaign is required.");
        if(jdbc.queryForObject("SELECT COUNT(*) FROM google_lead_forms WHERE campaign_id=?",Integer.class,campaignId)>0)
            throw new IllegalArgumentException("This campaign already has a Google lead form.");
        String callback=webhookBaseUrl.trim();
        if(!StringUtils.hasText(callback)) throw new IllegalStateException("GOOGLE_LEAD_WEBHOOK_BASE_URL must be configured with the public HTTPS base URL.");
        URI uri=URI.create(callback);
        if(!"https".equalsIgnoreCase(uri.getScheme()) || !StringUtils.hasText(uri.getHost()))
            throw new IllegalStateException("Google lead webhook URL must use public HTTPS.");
        callback=callback.replaceAll("/+$", "")+"/api/webhooks/google-ads/leads";
        List<String> fields=req.fields().stream().map(v->v.trim().toUpperCase(Locale.ROOT)).distinct().toList();
        if(!fields.contains("PHONE_NUMBER")) throw new IllegalArgumentException("PHONE_NUMBER is required to create CRM leads.");
        for(String f:fields) if(!List.of("FULL_NAME","FIRST_NAME","LAST_NAME","EMAIL","PHONE_NUMBER","POSTAL_CODE","STREET_ADDRESS","CITY","REGION","COUNTRY").contains(f))
            throw new IllegalArgumentException("Unsupported Google lead field: "+f);
        List<String> questions=req.customQuestions()==null?List.of():req.customQuestions().stream().filter(StringUtils::hasText).map(String::trim).toList();
        if(questions.size()>5) throw new IllegalArgumentException("At most five custom questions are supported.");
        GoogleAdsAccount account=accounts.findById(campaign.getGoogleAdsAccountId())
                .filter(a->a.getOrganizationId().equals(orgId)).orElseThrow(()->new ResourceNotFoundException("Google Ads account not found."));
        String businessName = req.businessName().trim();
        String headline = req.headline().trim();
        String description = req.description().trim();
        String callToAction = req.callToAction().trim().toUpperCase(Locale.ROOT);
        String callToActionDescription = req.callToActionDescription().trim();
        String privacyPolicyUrl = req.privacyPolicyUrl().trim();
        GoogleAdsService.CreatedResource asset=googleAds.createLeadForm(orgId,account.getCustomerId(),campaign.getGoogleResourceName(),
                businessName,headline,description,callToAction,
                callToActionDescription,privacyPolicyUrl,fields,questions,callback,req.googleKey(),SCHEMA_VERSION);
        String hash=sha256(req.googleKey());
        Instant created=Instant.now();
        jdbc.update("INSERT INTO google_lead_forms(form_id,organization_id,campaign_id,google_campaign_id,google_resource_name,webhook_secret_hash,schema_version,webhook_url,status,created_at,business_name,headline,description,call_to_action,call_to_action_description,privacy_policy_url,fields_json,custom_questions_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                asset.id(),orgId,campaignId,campaign.getGoogleCampaignId(),asset.resourceName(),hash,SCHEMA_VERSION,callback,"ACTIVE",Timestamp.from(created),
                businessName,headline,description,callToAction,callToActionDescription,privacyPolicyUrl,toJson(fields),toJson(questions));
        return new GoogleLeadFormResponse(campaignId,asset.id(),asset.resourceName(),"ACTIVE","WAITING",null,callback,SCHEMA_VERSION,created,
                businessName,headline,description,callToAction,callToActionDescription,privacyPolicyUrl,fields,questions);
    }

    @Transactional(readOnly=true)
    public GoogleLeadFormResponse get(UUID orgId,UUID campaignId) {
        return jdbc.query("SELECT f.campaign_id,f.form_id,f.google_resource_name,f.status,f.webhook_url,f.schema_version,f.created_at, " +
                        "f.business_name,f.headline,f.description,f.call_to_action,f.call_to_action_description,f.privacy_policy_url,f.fields_json,f.custom_questions_json, " +
                        "(SELECT MAX(e.received_at) FROM google_lead_webhook_events e WHERE e.form_id=f.form_id) last_event, " +
                        "(SELECT COUNT(*) FROM google_lead_webhook_events e WHERE e.form_id=f.form_id AND e.processing_status='FAILED' AND e.processing_attempts>=10) failed " +
                        "FROM google_lead_forms f WHERE f.organization_id=? AND f.campaign_id=?",
                rs->rs.next()?mapRow(rs):null,orgId,campaignId);
    }

    @Transactional(readOnly=true)
    public java.util.List<GoogleLeadFormResponse> listAll(UUID orgId) {
        return jdbc.query("SELECT f.campaign_id,f.form_id,f.google_resource_name,f.status,f.webhook_url,f.schema_version,f.created_at, " +
                        "f.business_name,f.headline,f.description,f.call_to_action,f.call_to_action_description,f.privacy_policy_url,f.fields_json,f.custom_questions_json, " +
                        "(SELECT MAX(e.received_at) FROM google_lead_webhook_events e WHERE e.form_id=f.form_id) last_event, " +
                        "(SELECT COUNT(*) FROM google_lead_webhook_events e WHERE e.form_id=f.form_id AND e.processing_status='FAILED' AND e.processing_attempts>=10) failed " +
                        "FROM google_lead_forms f WHERE f.organization_id=? ORDER BY f.created_at DESC",
                (rs, rowNum) -> mapRow(rs),
                orgId);
    }

    @Transactional
    public java.util.List<GoogleLeadFormResponse> syncFromGoogle(UUID orgId) {
        GoogleAdsAccount account = accounts.findByOrganizationIdAndSelectedTrue(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("No selected Google Ads account found."));
        if (StringUtils.hasText(account.getCustomerId())) {
            List<GoogleAdsService.FetchedLeadForm> remoteForms = googleAds.fetchLeadForms(orgId, account.getCustomerId());
            for (GoogleAdsService.FetchedLeadForm rf : remoteForms) {
                jdbc.update(
                        "UPDATE google_lead_forms SET business_name=?, headline=?, description=?, call_to_action=?, call_to_action_description=?, privacy_policy_url=?, fields_json=?, custom_questions_json=? " +
                                "WHERE organization_id=? AND (form_id=? OR google_resource_name=?)",
                        rf.businessName(),
                        rf.headline(),
                        rf.description(),
                        rf.callToAction(),
                        rf.callToActionDescription(),
                        rf.privacyPolicyUrl(),
                        toJson(rf.fields()),
                        toJson(rf.customQuestions()),
                        orgId,
                        rf.assetId(),
                        rf.resourceName()
                );
            }
        }
        return listAll(orgId);
    }

    private GoogleLeadFormResponse mapRow(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new GoogleLeadFormResponse(
                rs.getObject("campaign_id", UUID.class),
                rs.getString("form_id"),
                rs.getString("google_resource_name"),
                rs.getString("status"),
                rs.getInt("failed") > 0 ? "ERROR" : rs.getTimestamp("last_event") == null ? "WAITING" : "HEALTHY",
                rs.getTimestamp("last_event") == null ? null : rs.getTimestamp("last_event").toInstant(),
                rs.getString("webhook_url"),
                rs.getLong("schema_version"),
                rs.getTimestamp("created_at").toInstant(),
                rs.getString("business_name"),
                rs.getString("headline"),
                rs.getString("description"),
                rs.getString("call_to_action"),
                rs.getString("call_to_action_description"),
                rs.getString("privacy_policy_url"),
                fromJsonList(rs.getString("fields_json")),
                fromJsonList(rs.getString("custom_questions_json"))
        );
    }

    private static String toJson(List<String> values) {
        try { return MAPPER.writeValueAsString(values == null ? List.of() : values); }
        catch (Exception e) { return "[]"; }
    }

    private static List<String> fromJsonList(String json) {
        if (!StringUtils.hasText(json)) return List.of();
        try { return MAPPER.readValue(json, new TypeReference<List<String>>() {}); }
        catch (Exception e) { return List.of(); }
    }
    static String sha256(String text) {
        try { return java.util.HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8))); }
        catch(Exception e) { throw new IllegalStateException(e); }
    }
}
