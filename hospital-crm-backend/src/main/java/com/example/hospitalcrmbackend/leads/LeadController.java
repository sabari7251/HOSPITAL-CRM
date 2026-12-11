package com.example.hospitalcrmbackend.leads;

import com.example.hospitalcrmbackend.common.dto.CrmNoteRequest;
import com.example.hospitalcrmbackend.common.dto.CrmNoteResponse;
import com.example.hospitalcrmbackend.common.dto.CrmTaskRequest;
import com.example.hospitalcrmbackend.common.dto.CrmTaskResponse;
import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.common.service.CrmCollaborationService;
import com.example.hospitalcrmbackend.contacts.dto.ContactResponse;
import com.example.hospitalcrmbackend.leads.dto.LeadAssignRequest;
import com.example.hospitalcrmbackend.leads.dto.LeadBulkAssignRequest;
import com.example.hospitalcrmbackend.leads.dto.LeadRequest;
import com.example.hospitalcrmbackend.leads.dto.LeadResponse;
import com.example.hospitalcrmbackend.leads.dto.LeadServiceItemRequest;
import com.example.hospitalcrmbackend.leads.dto.LeadServiceItemResponse;
import com.example.hospitalcrmbackend.leads.dto.LeadStageHistoryResponse;
import com.example.hospitalcrmbackend.leads.dto.LeadStatusRequest;
import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/leads")
@RequiredArgsConstructor
public class LeadController {
    private static final String ENTITY_TYPE = "LEAD";

    private final LeadService leadService;
    private final CrmCollaborationService collaborationService;
    private final OrganizationContext organizationContext;

    @PostMapping
    public ResponseEntity<LeadResponse> create(@Valid @RequestBody LeadRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leadService.create(organizationContext.requireOrganizationId(), request));
    }

    @GetMapping("/{leadId}")
    public ResponseEntity<LeadResponse> get(@PathVariable UUID leadId) {
        return ResponseEntity.ok(leadService.get(organizationContext.requireOrganizationId(), leadId));
    }

    @GetMapping
    public ResponseEntity<Page<LeadResponse>> list(
            @RequestParam(required = false) LeadStatus status,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20) Pageable pageable) {
        UUID orgId = organizationContext.requireOrganizationId();
        UUID assigneeFilter = organizationContext.hasRole("ROLE_SERVICE_DESK")
                ? organizationContext.requireUserUuid()
                : null;
        return ResponseEntity.ok(leadService.list(orgId, status, query, pageable, assigneeFilter));
    }

    @PutMapping("/{leadId}")
    public ResponseEntity<LeadResponse> update(@PathVariable UUID leadId, @Valid @RequestBody LeadRequest request) {
        return ResponseEntity.ok(leadService.update(organizationContext.requireOrganizationId(), leadId, request));
    }

    @DeleteMapping("/{leadId}")
    public ResponseEntity<Void> delete(@PathVariable UUID leadId) {
        leadService.delete(organizationContext.requireOrganizationId(), leadId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{leadId}/assign")
    public ResponseEntity<LeadResponse> assign(
            @PathVariable UUID leadId,
            @RequestBody LeadAssignRequest request
    ) {
        if (organizationContext.hasRole("ROLE_SERVICE_DESK")) {
            throw new AccessDeniedException("Only Managers or Admins can assign leads.");
        }
        return ResponseEntity.ok(leadService.assign(
                organizationContext.requireOrganizationId(), leadId, request.assignedToUserId()));
    }

    @PostMapping("/bulk-assign")
    public ResponseEntity<List<LeadResponse>> bulkAssign(@Valid @RequestBody LeadBulkAssignRequest request) {
        if (organizationContext.hasRole("ROLE_SERVICE_DESK")) {
            throw new AccessDeniedException("Only Managers or Admins can assign leads.");
        }
        return ResponseEntity.ok(leadService.bulkAssign(
                organizationContext.requireOrganizationId(), request.leadIds(), request.assignedToUserId()));
    }

    @PatchMapping("/{leadId}/status")
    public ResponseEntity<LeadResponse> updateStatus(
            @PathVariable UUID leadId,
            @Valid @RequestBody LeadStatusRequest request
    ) {
        return ResponseEntity.ok(leadService.updateStatus(
                organizationContext.requireOrganizationId(),
                leadId,
                request.leadStatus(),
                request.reason(),
                request.changedBy(),
                request.appointmentDate()));
    }

    @GetMapping("/reminders/tomorrow")
    public ResponseEntity<List<LeadResponse>> listTomorrowAppointments() {
        return ResponseEntity.ok(leadService.listTomorrowAppointments(organizationContext.requireOrganizationId()));
    }

    @GetMapping("/{leadId}/history")
    public ResponseEntity<List<LeadStageHistoryResponse>> listHistory(@PathVariable UUID leadId) {
        return ResponseEntity.ok(leadService.listHistory(organizationContext.requireOrganizationId(), leadId));
    }

    @PostMapping("/{leadId}/convert")
    public ResponseEntity<ContactResponse> convert(@PathVariable UUID leadId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leadService.convertToContact(organizationContext.requireOrganizationId(), leadId));
    }

    // ── Services / Enquiries ──────────────────────────────────────────────────

    @GetMapping("/{leadId}/services")
    public ResponseEntity<List<LeadServiceItemResponse>> listServices(@PathVariable UUID leadId) {
        return ResponseEntity.ok(leadService.listServices(organizationContext.requireOrganizationId(), leadId));
    }

    @PostMapping("/{leadId}/services")
    public ResponseEntity<LeadServiceItemResponse> addService(
            @PathVariable UUID leadId,
            @Valid @RequestBody LeadServiceItemRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leadService.addService(organizationContext.requireOrganizationId(), leadId, request));
    }

    @DeleteMapping("/{leadId}/services/{serviceId}")
    public ResponseEntity<Void> deleteService(@PathVariable UUID leadId, @PathVariable UUID serviceId) {
        leadService.deleteService(organizationContext.requireOrganizationId(), leadId, serviceId);
        return ResponseEntity.noContent().build();
    }

    // ── Notes ─────────────────────────────────────────────────────────────────

    @GetMapping("/{leadId}/notes")
    public ResponseEntity<List<CrmNoteResponse>> listNotes(@PathVariable UUID leadId) {
        UUID orgId = organizationContext.requireOrganizationId();
        leadService.requireLead(orgId, leadId);
        return ResponseEntity.ok(collaborationService.listNotes(orgId, ENTITY_TYPE, leadId));
    }

    @PostMapping("/{leadId}/notes")
    public ResponseEntity<CrmNoteResponse> addNote(
            @PathVariable UUID leadId,
            @Valid @RequestBody CrmNoteRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        leadService.requireLead(orgId, leadId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(collaborationService.addNote(orgId, ENTITY_TYPE, leadId, request));
    }

    @DeleteMapping("/{leadId}/notes/{noteId}")
    public ResponseEntity<Void> deleteNote(@PathVariable UUID leadId, @PathVariable UUID noteId) {
        UUID orgId = organizationContext.requireOrganizationId();
        leadService.requireLead(orgId, leadId);
        collaborationService.deleteNote(orgId, noteId);
        return ResponseEntity.noContent().build();
    }

    // ── Follow-up Tasks & Reminders ───────────────────────────────────────────

    @GetMapping("/{leadId}/tasks")
    public ResponseEntity<List<CrmTaskResponse>> listTasks(@PathVariable UUID leadId) {
        UUID orgId = organizationContext.requireOrganizationId();
        leadService.requireLead(orgId, leadId);
        return ResponseEntity.ok(collaborationService.listTasks(orgId, ENTITY_TYPE, leadId));
    }

    @PostMapping("/{leadId}/tasks")
    public ResponseEntity<CrmTaskResponse> addTask(
            @PathVariable UUID leadId,
            @Valid @RequestBody CrmTaskRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        leadService.requireLead(orgId, leadId);
        UUID assignee = request.assignedToUserId() != null
                ? request.assignedToUserId()
                : organizationContext.requireUserUuid();
        CrmTaskRequest effective = new CrmTaskRequest(
                request.title(),
                request.channel(),
                request.dueAt(),
                request.reminderAt(),
                request.status(),
                assignee
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(collaborationService.addTask(orgId, ENTITY_TYPE, leadId, effective));
    }

    @PatchMapping("/{leadId}/tasks/{taskId}")
    public ResponseEntity<CrmTaskResponse> updateTaskStatus(
            @PathVariable UUID leadId,
            @PathVariable UUID taskId,
            @RequestParam String status
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        leadService.requireLead(orgId, leadId);
        return ResponseEntity.ok(collaborationService.updateTaskStatus(orgId, taskId, status));
    }

    @DeleteMapping("/{leadId}/tasks/{taskId}")
    public ResponseEntity<Void> deleteTask(@PathVariable UUID leadId, @PathVariable UUID taskId) {
        UUID orgId = organizationContext.requireOrganizationId();
        leadService.requireLead(orgId, leadId);
        collaborationService.deleteTask(orgId, taskId);
        return ResponseEntity.noContent().build();
    }
}
