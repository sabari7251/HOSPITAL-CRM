package com.example.hospitalcrmbackend.marketing.content.controller;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.content.dto.ContentTaskRequest;
import com.example.hospitalcrmbackend.marketing.content.dto.ContentTaskResponse;
import com.example.hospitalcrmbackend.marketing.content.dto.ContentTaskStatusRequest;
import com.example.hospitalcrmbackend.marketing.content.service.ContentTaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/content-tasks")
@RequiredArgsConstructor
public class ContentTaskController {

    private final ContentTaskService contentTaskService;
    private final OrganizationContext organizationContext;

    @GetMapping
    public ResponseEntity<List<ContentTaskResponse>> list(
            @RequestParam(required = false) UUID assignedToUserId,
            @RequestParam(required = false) String status
    ) {
        UUID effectiveAssignee = organizationContext.hasRole("ROLE_CONTENT_MANAGER")
                ? organizationContext.requireUserUuid()
                : assignedToUserId;
        return ResponseEntity.ok(contentTaskService.list(
                organizationContext.requireOrganizationId(), effectiveAssignee, status));
    }

    @PostMapping
    public ResponseEntity<ContentTaskResponse> create(@Valid @RequestBody ContentTaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(contentTaskService.create(organizationContext.requireOrganizationId(), request));
    }

    @PatchMapping("/{taskId}/status")
    public ResponseEntity<ContentTaskResponse> updateStatus(
            @PathVariable UUID taskId,
            @Valid @RequestBody ContentTaskStatusRequest request
    ) {
        return ResponseEntity.ok(contentTaskService.updateStatus(
                organizationContext.requireOrganizationId(), taskId, request.status()));
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> delete(@PathVariable UUID taskId) {
        contentTaskService.delete(organizationContext.requireOrganizationId(), taskId);
        return ResponseEntity.noContent().build();
    }
}
