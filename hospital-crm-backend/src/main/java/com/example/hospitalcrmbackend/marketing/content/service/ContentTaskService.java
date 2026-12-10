package com.example.hospitalcrmbackend.marketing.content.service;

import com.example.hospitalcrmbackend.admin.entity.CrmUser;
import com.example.hospitalcrmbackend.admin.repository.CrmUserRepository;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.content.dto.ContentTaskRequest;
import com.example.hospitalcrmbackend.marketing.content.dto.ContentTaskResponse;
import com.example.hospitalcrmbackend.marketing.content.entity.ContentTask;
import com.example.hospitalcrmbackend.marketing.content.repository.ContentTaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ContentTaskService {

    private static final Set<String> VALID_STATUSES = Set.of(
            "ASSIGNED", "IN_PROGRESS", "SUBMITTED", "APPROVED", "CHANGES_REQUESTED"
    );

    private final ContentTaskRepository contentTaskRepository;
    private final CrmUserRepository userRepository;

    @Transactional(readOnly = true)
    public List<ContentTaskResponse> list(UUID organizationId, UUID assignedToUserId, String status) {
        List<ContentTask> rows;
        if (assignedToUserId != null) {
            rows = contentTaskRepository.findByOrganizationIdAndAssignedToUserIdOrderByCreatedAtDesc(organizationId, assignedToUserId);
        } else if (StringUtils.hasText(status)) {
            rows = contentTaskRepository.findByOrganizationIdAndStatusOrderByCreatedAtDesc(organizationId, status.trim().toUpperCase(Locale.ROOT));
        } else {
            rows = contentTaskRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);
        }
        return rows.stream().map(t -> toResponse(t, resolveUserName(organizationId, t.getAssignedToUserId()))).toList();
    }

    @Transactional
    public ContentTaskResponse create(UUID organizationId, ContentTaskRequest request) {
        if (request.assignedToUserId() != null) {
            userRepository.findByIdAndOrganizationId(request.assignedToUserId(), organizationId)
                    .orElseThrow(() -> new ResourceNotFoundException("Content Manager user not found: " + request.assignedToUserId()));
        }
        ContentTask task = ContentTask.builder()
                .organizationId(organizationId)
                .title(request.title().trim())
                .serviceName(trimToNull(request.serviceName()))
                .campaignRequirement(trimToNull(request.campaignRequirement()))
                .instructions(request.instructions().trim())
                .assignedToUserId(request.assignedToUserId())
                .assignedByName(StringUtils.hasText(request.assignedByName()) ? request.assignedByName().trim() : "Manager")
                .status("ASSIGNED")
                .dueAt(request.dueAt())
                .build();
        ContentTask saved = contentTaskRepository.save(task);
        return toResponse(saved, resolveUserName(organizationId, saved.getAssignedToUserId()));
    }

    @Transactional
    public ContentTaskResponse updateStatus(UUID organizationId, UUID taskId, String status) {
        String normalized = status.trim().toUpperCase(Locale.ROOT);
        if (!VALID_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid content task status: " + status);
        }
        ContentTask task = contentTaskRepository.findByIdAndOrganizationId(taskId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Content task not found: " + taskId));
        task.setStatus(normalized);
        ContentTask saved = contentTaskRepository.save(task);
        return toResponse(saved, resolveUserName(organizationId, saved.getAssignedToUserId()));
    }

    @Transactional
    public void delete(UUID organizationId, UUID taskId) {
        ContentTask task = contentTaskRepository.findByIdAndOrganizationId(taskId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Content task not found: " + taskId));
        contentTaskRepository.delete(task);
    }

    private String resolveUserName(UUID organizationId, UUID userId) {
        if (userId == null) return null;
        return userRepository.findByIdAndOrganizationId(userId, organizationId)
                .map(CrmUser::getFullName)
                .orElse(null);
    }

    private static String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private static ContentTaskResponse toResponse(ContentTask t, String assignedToUserName) {
        return new ContentTaskResponse(
                t.getId(),
                t.getTitle(),
                t.getServiceName(),
                t.getCampaignRequirement(),
                t.getInstructions(),
                t.getAssignedToUserId(),
                assignedToUserName,
                t.getAssignedByName(),
                t.getStatus(),
                t.getDueAt(),
                t.getCreatedAt(),
                t.getUpdatedAt()
        );
    }
}
