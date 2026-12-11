package com.example.hospitalcrmbackend.common.service;

import com.example.hospitalcrmbackend.common.dto.CrmNoteRequest;
import com.example.hospitalcrmbackend.common.dto.CrmNoteResponse;
import com.example.hospitalcrmbackend.common.dto.CrmTaskRequest;
import com.example.hospitalcrmbackend.common.dto.CrmTaskResponse;
import com.example.hospitalcrmbackend.common.entity.CrmFollowUpTask;
import com.example.hospitalcrmbackend.common.entity.CrmNote;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.common.repository.CrmFollowUpTaskRepository;
import com.example.hospitalcrmbackend.common.repository.CrmNoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CrmCollaborationService {

    private final CrmNoteRepository noteRepository;
    private final CrmFollowUpTaskRepository taskRepository;

    public static CrmNoteResponse toNoteResponse(CrmNote note) {
        return new CrmNoteResponse(
                note.getId(),
                note.getEntityType(),
                note.getEntityId(),
                note.getChannel(),
                note.getBody(),
                note.getAuthorName(),
                note.getCreatedAt()
        );
    }

    public static CrmTaskResponse toTaskResponse(CrmFollowUpTask task) {
        return new CrmTaskResponse(
                task.getId(),
                task.getEntityType(),
                task.getEntityId(),
                task.getTitle(),
                task.getChannel(),
                task.getDueAt(),
                task.getReminderAt(),
                task.getStatus(),
                task.getAssignedToUserId(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<CrmNoteResponse> listNotes(UUID organizationId, String entityType, UUID entityId) {
        return noteRepository
                .findByOrganizationIdAndEntityTypeAndEntityIdOrderByCreatedAtDesc(organizationId, entityType, entityId)
                .stream()
                .map(CrmCollaborationService::toNoteResponse)
                .toList();
    }

    @Transactional
    public CrmNoteResponse addNote(UUID organizationId, String entityType, UUID entityId, CrmNoteRequest request) {
        CrmNote note = CrmNote.builder()
                .organizationId(organizationId)
                .entityType(entityType)
                .entityId(entityId)
                .channel(StringUtils.hasText(request.channel()) ? request.channel().trim().toUpperCase() : "INTERNAL")
                .body(request.body().trim())
                .authorName(StringUtils.hasText(request.authorName()) ? request.authorName().trim() : "CRM User")
                .build();
        return toNoteResponse(noteRepository.save(note));
    }

    @Transactional
    public void deleteNote(UUID organizationId, UUID noteId) {
        CrmNote note = noteRepository.findByIdAndOrganizationId(noteId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found: " + noteId));
        noteRepository.delete(note);
    }

    @Transactional(readOnly = true)
    public Page<CrmTaskResponse> listAllTasks(UUID organizationId, UUID assignedToUserId, String status, Pageable pageable) {
        String normalizedStatus = StringUtils.hasText(status) ? status.trim().toUpperCase() : null;
        Page<CrmFollowUpTask> page;
        if (assignedToUserId != null && normalizedStatus != null) {
            page = taskRepository.findByOrganizationIdAndAssignedToUserIdAndStatusOrderByCreatedAtDesc(
                    organizationId, assignedToUserId, normalizedStatus, pageable);
        } else if (assignedToUserId != null) {
            page = taskRepository.findByOrganizationIdAndAssignedToUserIdOrderByCreatedAtDesc(
                    organizationId, assignedToUserId, pageable);
        } else if (normalizedStatus != null) {
            page = taskRepository.findByOrganizationIdAndStatusOrderByCreatedAtDesc(
                    organizationId, normalizedStatus, pageable);
        } else {
            page = taskRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId, pageable);
        }
        return page.map(CrmCollaborationService::toTaskResponse);
    }

    @Transactional(readOnly = true)
    public List<CrmTaskResponse> listTasks(UUID organizationId, String entityType, UUID entityId) {
        return taskRepository
                .findByOrganizationIdAndEntityTypeAndEntityIdOrderByCreatedAtDesc(organizationId, entityType, entityId)
                .stream()
                .map(CrmCollaborationService::toTaskResponse)
                .toList();
    }

    @Transactional
    public CrmTaskResponse addTask(UUID organizationId, String entityType, UUID entityId, CrmTaskRequest request) {
        CrmFollowUpTask task = CrmFollowUpTask.builder()
                .organizationId(organizationId)
                .entityType(entityType)
                .entityId(entityId)
                .title(request.title().trim())
                .channel(StringUtils.hasText(request.channel()) ? request.channel().trim().toUpperCase() : "CALL")
                .dueAt(request.dueAt())
                .reminderAt(request.reminderAt())
                .status(StringUtils.hasText(request.status()) ? request.status().trim().toUpperCase() : "OPEN")
                .assignedToUserId(request.assignedToUserId())
                .build();
        return toTaskResponse(taskRepository.save(task));
    }

    @Transactional
    public CrmTaskResponse updateTaskStatus(UUID organizationId, UUID taskId, String status) {
        CrmFollowUpTask task = taskRepository.findByIdAndOrganizationId(taskId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));
        task.setStatus(status.trim().toUpperCase());
        return toTaskResponse(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(UUID organizationId, UUID taskId) {
        CrmFollowUpTask task = taskRepository.findByIdAndOrganizationId(taskId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));
        taskRepository.delete(task);
    }
}
