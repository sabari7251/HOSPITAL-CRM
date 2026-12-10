package com.example.hospitalcrmbackend.contacts.controller;

import com.example.hospitalcrmbackend.common.dto.CrmNoteRequest;
import com.example.hospitalcrmbackend.common.dto.CrmNoteResponse;
import com.example.hospitalcrmbackend.common.dto.CrmTaskRequest;
import com.example.hospitalcrmbackend.common.dto.CrmTaskResponse;
import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.common.service.CrmCollaborationService;
import com.example.hospitalcrmbackend.contacts.dto.ContactLifecycleRequest;
import com.example.hospitalcrmbackend.contacts.dto.ContactRequest;
import com.example.hospitalcrmbackend.contacts.dto.ContactResponse;
import com.example.hospitalcrmbackend.contacts.entity.LifecycleStage;
import com.example.hospitalcrmbackend.contacts.service.ContactService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
@RequestMapping("/api/v1/contacts")
@RequiredArgsConstructor
public class ContactController {

    private static final String ENTITY_TYPE = "CONTACT";

    private final ContactService contactService;
    private final CrmCollaborationService collaborationService;
    private final OrganizationContext organizationContext;

    @GetMapping
    public ResponseEntity<Page<ContactResponse>> list(
            @RequestParam(required = false) LifecycleStage stage,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        return ResponseEntity.ok(contactService.list(organizationContext.requireOrganizationId(), stage, query, pageable));
    }

    @GetMapping("/{contactId}")
    public ResponseEntity<ContactResponse> get(@PathVariable UUID contactId) {
        return ResponseEntity.ok(contactService.get(organizationContext.requireOrganizationId(), contactId));
    }

    @PostMapping
    public ResponseEntity<ContactResponse> create(@Valid @RequestBody ContactRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(contactService.create(organizationContext.requireOrganizationId(), request));
    }

    @PutMapping("/{contactId}")
    public ResponseEntity<ContactResponse> update(
            @PathVariable UUID contactId,
            @Valid @RequestBody ContactRequest request
    ) {
        return ResponseEntity.ok(contactService.update(organizationContext.requireOrganizationId(), contactId, request));
    }

    @PatchMapping("/{contactId}/lifecycle")
    public ResponseEntity<ContactResponse> updateLifecycle(
            @PathVariable UUID contactId,
            @Valid @RequestBody ContactLifecycleRequest request
    ) {
        return ResponseEntity.ok(contactService.updateLifecycle(
                organizationContext.requireOrganizationId(), contactId, request.lifecycleStage()));
    }

    @DeleteMapping("/{contactId}")
    public ResponseEntity<Void> delete(@PathVariable UUID contactId) {
        contactService.delete(organizationContext.requireOrganizationId(), contactId);
        return ResponseEntity.noContent().build();
    }

    // ── Notes ─────────────────────────────────────────────────────────────────

    @GetMapping("/{contactId}/notes")
    public ResponseEntity<List<CrmNoteResponse>> listNotes(@PathVariable UUID contactId) {
        UUID orgId = organizationContext.requireOrganizationId();
        contactService.requireContact(orgId, contactId);
        return ResponseEntity.ok(collaborationService.listNotes(orgId, ENTITY_TYPE, contactId));
    }

    @PostMapping("/{contactId}/notes")
    public ResponseEntity<CrmNoteResponse> addNote(
            @PathVariable UUID contactId,
            @Valid @RequestBody CrmNoteRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        contactService.requireContact(orgId, contactId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(collaborationService.addNote(orgId, ENTITY_TYPE, contactId, request));
    }

    @DeleteMapping("/{contactId}/notes/{noteId}")
    public ResponseEntity<Void> deleteNote(@PathVariable UUID contactId, @PathVariable UUID noteId) {
        UUID orgId = organizationContext.requireOrganizationId();
        contactService.requireContact(orgId, contactId);
        collaborationService.deleteNote(orgId, noteId);
        return ResponseEntity.noContent().build();
    }

    // ── Follow-up Tasks ───────────────────────────────────────────────────────

    @GetMapping("/{contactId}/tasks")
    public ResponseEntity<List<CrmTaskResponse>> listTasks(@PathVariable UUID contactId) {
        UUID orgId = organizationContext.requireOrganizationId();
        contactService.requireContact(orgId, contactId);
        return ResponseEntity.ok(collaborationService.listTasks(orgId, ENTITY_TYPE, contactId));
    }

    @PostMapping("/{contactId}/tasks")
    public ResponseEntity<CrmTaskResponse> addTask(
            @PathVariable UUID contactId,
            @Valid @RequestBody CrmTaskRequest request
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        contactService.requireContact(orgId, contactId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(collaborationService.addTask(orgId, ENTITY_TYPE, contactId, request));
    }

    @PatchMapping("/{contactId}/tasks/{taskId}")
    public ResponseEntity<CrmTaskResponse> updateTaskStatus(
            @PathVariable UUID contactId,
            @PathVariable UUID taskId,
            @RequestParam String status
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        contactService.requireContact(orgId, contactId);
        return ResponseEntity.ok(collaborationService.updateTaskStatus(orgId, taskId, status));
    }

    @DeleteMapping("/{contactId}/tasks/{taskId}")
    public ResponseEntity<Void> deleteTask(@PathVariable UUID contactId, @PathVariable UUID taskId) {
        UUID orgId = organizationContext.requireOrganizationId();
        contactService.requireContact(orgId, contactId);
        collaborationService.deleteTask(orgId, taskId);
        return ResponseEntity.noContent().build();
    }
}
