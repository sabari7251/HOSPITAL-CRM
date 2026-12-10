package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.leads.entity.Lead;
import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import com.example.hospitalcrmbackend.leads.repository.LeadRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;

@Component
public class GoogleLeadWebhookProcessor {
    private final JdbcTemplate jdbc; private final ObjectMapper mapper; private final LeadRepository leads;
    public GoogleLeadWebhookProcessor(JdbcTemplate jdbc,ObjectMapper mapper,LeadRepository leads) { this.jdbc=jdbc;this.mapper=mapper;this.leads=leads; }

    @Scheduled(fixedDelayString="${google.leads.processing-delay-ms:5000}")
    public void processPending() {
        List<Event> events=jdbc.query("SELECT id,payload::text,organization_id,external_lead_id FROM google_lead_webhook_events WHERE processing_status IN ('PENDING','FAILED') AND processing_attempts<10 ORDER BY received_at LIMIT 50",
                (rs,n)->new Event(rs.getObject(1,UUID.class),rs.getString(2),rs.getObject(3,UUID.class),rs.getString(4)));
        for(Event e:events) process(e);
    }
    @Transactional
    public void process(Event e) {
        int claimed=jdbc.update("UPDATE google_lead_webhook_events SET processing_status='PROCESSING',processing_attempts=processing_attempts+1 WHERE id=? AND processing_status IN ('PENDING','FAILED')",e.id);
        if(claimed==0)return;
        try {
            JsonNode root=mapper.readTree(e.payload); Map<String,String> values=new HashMap<>();
            for(JsonNode item:root.path("user_column_data")) values.put(item.path("column_id").asString("").toUpperCase(Locale.ROOT),item.path("string_value").asString(""));
            String full=values.getOrDefault("FULL_NAME","").trim();
            String first=values.getOrDefault("FIRST_NAME","").trim(); String last=values.getOrDefault("LAST_NAME","").trim();
            if(first.isBlank()&&!full.isBlank()){int p=full.indexOf(' ');first=p<0?full:full.substring(0,p);if(last.isBlank()&&p>=0)last=full.substring(p+1).trim();}
            String phone=first(values,"PHONE_NUMBER","PHONE_NUMBER_VERIFIED","WORK_PHONE");
            if(first.isBlank()||phone.isBlank())throw new IllegalArgumentException("Required lead name or PHONE_NUMBER is missing.");
            if(!leads.existsByOrganizationIdAndMarketingPlatformAndPlatformLeadId(e.organizationId,"GOOGLE_ADS",e.leadId)) {
                Lead lead=Lead.builder().organizationId(e.organizationId).firstName(first).lastName(blankToNull(last))
                        .email(blankToNull(first(values,"EMAIL","WORK_EMAIL"))).mobileNumber(phone)
                        .leadSource("GOOGLE_ADS_LEAD_FORM").campaign("Google Ads lead form")
                        .enquirySummary(questionSummary(values)).marketingPlatform("GOOGLE_ADS").platformLeadId(e.leadId)
                        .campaignId(text(root,"campaign_id")).adGroupId(text(root,"adgroup_id"))
                        .adId(text(root,"creative_id")).clickId(text(root,"gcl_id")).leadStatus(LeadStatus.NEW).build();
                leads.save(lead);
            }
            jdbc.update("UPDATE google_lead_webhook_events SET processing_status='PROCESSED',last_error=NULL,processed_at=? WHERE id=?",Timestamp.from(Instant.now()),e.id);
        } catch(Exception ex) {
            jdbc.update("UPDATE google_lead_webhook_events SET processing_status='FAILED',last_error=?,processed_at=? WHERE id=?",ex.getMessage(),Timestamp.from(Instant.now()),e.id);
        }
    }
    private String first(Map<String,String> m,String...keys){for(String k:keys)if(m.containsKey(k)&&!m.get(k).isBlank())return m.get(k).trim();return "";}
    private String text(JsonNode n,String key){return n.path(key).asString(null);}
    private String blankToNull(String s){return s==null||s.isBlank()?null:s;}
    private String questionSummary(Map<String,String> values){return values.entrySet().stream().filter(e->!Set.of("FULL_NAME","FIRST_NAME","LAST_NAME","EMAIL","WORK_EMAIL","PHONE_NUMBER","PHONE_NUMBER_VERIFIED","WORK_PHONE").contains(e.getKey())).map(e->e.getKey()+": "+e.getValue()).reduce((a,b)->a+"; "+b).orElse(null);}
    private record Event(UUID id,String payload,UUID organizationId,String leadId) { }
}
