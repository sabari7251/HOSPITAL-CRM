package com.example.hospitalcrmbackend.admin.service;

import com.example.hospitalcrmbackend.admin.entity.*;
import com.example.hospitalcrmbackend.admin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RoleProfileProvisioningService {
    private final AdminProfileRepository adminProfileRepository;
    private final ManagerProfileRepository managerProfileRepository;
    private final ServiceDeskProfileRepository serviceDeskProfileRepository;
    private final ContentManagerProfileRepository contentManagerProfileRepository;

    @Transactional
    public void ensureProfileForUser(CrmUser user,
                                     String shiftWindow,
                                     String primaryChannel,
                                     String specialization,
                                     String departmentScope) {
        switch (user.getDepartment()) {
            case ADMIN -> adminProfileRepository.findByUserId(user.getId())
                    .orElseGet(() -> adminProfileRepository.save(AdminProfile.builder()
                            .organizationId(user.getOrganizationId())
                            .userId(user.getId())
                            .superAdmin(false)
                            .canManageIntegrations(true)
                            .build()));
            case MANAGER -> managerProfileRepository.findByUserId(user.getId())
                    .orElseGet(() -> managerProfileRepository.save(ManagerProfile.builder()
                            .organizationId(user.getOrganizationId())
                            .userId(user.getId())
                            .departmentScope(departmentScope != null ? departmentScope : "ALL")
                            .canApproveAds(true)
                            .canAssignWorkflows(true)
                            .build()));
            case SERVICE_DESK -> serviceDeskProfileRepository.findByUserId(user.getId())
                    .orElseGet(() -> serviceDeskProfileRepository.save(ServiceDeskProfile.builder()
                            .organizationId(user.getOrganizationId())
                            .userId(user.getId())
                            .shiftWindow(shiftWindow)
                            .specialization(specialization)
                            .maxActiveLeads(50)
                            .build()));
            case CONTENT_MANAGER -> contentManagerProfileRepository.findByUserId(user.getId())
                    .orElseGet(() -> contentManagerProfileRepository.save(ContentManagerProfile.builder()
                            .organizationId(user.getOrganizationId())
                            .userId(user.getId())
                            .primaryChannel(primaryChannel != null ? primaryChannel : "ALL")
                            .specialization(specialization)
                            .build()));
        }
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getProfileSummary(CrmUser user) {
        return switch (user.getDepartment()) {
            case ADMIN -> adminProfileRepository.findByUserId(user.getId())
                    .<Map<String, Object>>map(p -> Map.of(
                            "profileId", p.getId(),
                            "type", "ADMIN",
                            "superAdmin", p.isSuperAdmin(),
                            "canManageIntegrations", p.isCanManageIntegrations()))
                    .orElse(Map.of("type", "ADMIN"));
            case MANAGER -> managerProfileRepository.findByUserId(user.getId())
                    .<Map<String, Object>>map(p -> Map.of(
                            "profileId", p.getId(),
                            "type", "MANAGER",
                            "departmentScope", p.getDepartmentScope() == null ? "ALL" : p.getDepartmentScope(),
                            "canApproveAds", p.isCanApproveAds(),
                            "canAssignWorkflows", p.isCanAssignWorkflows()))
                    .orElse(Map.of("type", "MANAGER"));
            case SERVICE_DESK -> serviceDeskProfileRepository.findByUserId(user.getId())
                    .<Map<String, Object>>map(p -> Map.of(
                            "profileId", p.getId(),
                            "type", "SERVICE_DESK",
                            "shiftWindow", p.getShiftWindow() == null ? "" : p.getShiftWindow(),
                            "maxActiveLeads", p.getMaxActiveLeads()))
                    .orElse(Map.of("type", "SERVICE_DESK"));
            case CONTENT_MANAGER -> contentManagerProfileRepository.findByUserId(user.getId())
                    .<Map<String, Object>>map(p -> Map.of(
                            "profileId", p.getId(),
                            "type", "CONTENT_MANAGER",
                            "primaryChannel", p.getPrimaryChannel() == null ? "ALL" : p.getPrimaryChannel()))
                    .orElse(Map.of("type", "CONTENT_MANAGER"));
        };
    }
}
