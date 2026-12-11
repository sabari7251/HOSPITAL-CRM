package com.example.hospitalcrmbackend.common.controller;

import com.example.hospitalcrmbackend.common.dto.CrmTaskRequest;
import com.example.hospitalcrmbackend.common.dto.CrmTaskResponse;
import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.common.service.CrmCollaborationService;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final CrmCollaborationService collaborationService;
    private final OrganizationContext organizationContext;

    @GetMapping
    public ResponseEntity<Page<CrmTaskResponse>> list(
            @RequestParam(required = false) UUID assignedToUserId,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 50) Pageable pageable
    ) {
        UUID orgId = organizationContext.requireOrganizationId();
        UUID effectiveAssignee = organizationContext.hasRole("ROLE_SERVICE_DESK")
                ? organizationContext.requireUserUuid()
                : assignedToUserId;
        return ResponseEntity.ok(collaborationService.listAllTasks(orgId, effectiveAssignee, status, pageable));
    }

    @PostMapping
    public ResponseEntity<CrmTaskResponse> create(@Valid @RequestBody CrmTaskRequest request) {
        UUID orgId = organizationContext.requireOrganizationId();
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
                .body(collaborationService.addTask(orgId, "GENERAL", orgId, effective));
    }

    @PatchMapping("/{taskId}/status")
    public ResponseEntity<CrmTaskResponse> updateStatus(
            @PathVariable UUID taskId,
            @RequestParam String status
    ) {
        return ResponseEntity.ok(
                collaborationService.updateTaskStatus(organizationContext.requireOrganizationId(), taskId, status));
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> delete(@PathVariable UUID taskId) {
        collaborationService.deleteTask(organizationContext.requireOrganizationId(), taskId);
        return ResponseEntity.noContent().build();
    }
}
