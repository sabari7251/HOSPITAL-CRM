package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.CreateMetaLeadFormRequest;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaLeadFormResponse;
import com.example.hospitalcrmbackend.marketing.integrations.meta.dto.MetaLeadSyncResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/integrations/meta/lead-forms")
@RequiredArgsConstructor
public class MetaLeadFormController {

    private final MetaLeadFormService leadFormService;
    private final OrganizationContext organizationContext;

    @PostMapping
    public ResponseEntity<MetaLeadFormResponse> create(@Valid @RequestBody CreateMetaLeadFormRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leadFormService.create(organizationContext.requireOrganizationId(), request));
    }

    @GetMapping
    public ResponseEntity<List<MetaLeadFormResponse>> list() {
        return ResponseEntity.ok(leadFormService.list(organizationContext.requireOrganizationId()));
    }

    @GetMapping("/{formId}")
    public ResponseEntity<MetaLeadFormResponse> get(@PathVariable UUID formId) {
        return ResponseEntity.ok(leadFormService.get(organizationContext.requireOrganizationId(), formId));
    }

    @PostMapping("/sync")
    public ResponseEntity<List<MetaLeadFormResponse>> syncRemoteForms() {
        return ResponseEntity.ok(leadFormService.syncRemoteForms(organizationContext.requireOrganizationId()));
    }

    @PostMapping("/{formId}/sync-leads")
    public ResponseEntity<MetaLeadSyncResponse> syncLeads(@PathVariable UUID formId) {
        return ResponseEntity.ok(leadFormService.syncLeads(organizationContext.requireOrganizationId(), formId));
    }
}
