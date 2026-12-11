package com.example.hospitalcrmbackend.leads;

import com.example.hospitalcrmbackend.admin.entity.CrmUser;
import com.example.hospitalcrmbackend.admin.repository.CrmUserRepository;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.contacts.dto.ContactResponse;
import com.example.hospitalcrmbackend.contacts.entity.Contact;
import com.example.hospitalcrmbackend.contacts.entity.LifecycleStage;
import com.example.hospitalcrmbackend.contacts.repository.ContactRepository;
import com.example.hospitalcrmbackend.contacts.service.ContactService;
import com.example.hospitalcrmbackend.leads.dto.LeadRequest;
import com.example.hospitalcrmbackend.leads.dto.LeadResponse;
import com.example.hospitalcrmbackend.leads.dto.LeadServiceItemRequest;
import com.example.hospitalcrmbackend.leads.dto.LeadServiceItemResponse;
import com.example.hospitalcrmbackend.leads.dto.LeadStageHistoryResponse;
import com.example.hospitalcrmbackend.leads.entity.Lead;
import com.example.hospitalcrmbackend.leads.entity.LeadServiceItem;
import com.example.hospitalcrmbackend.leads.entity.LeadStageHistory;
import com.example.hospitalcrmbackend.leads.entity.LeadStatus;
import com.example.hospitalcrmbackend.leads.repository.LeadRepository;
import com.example.hospitalcrmbackend.leads.repository.LeadServiceItemRepository;
import com.example.hospitalcrmbackend.leads.repository.LeadStageHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LeadService {
    private final LeadRepository leadRepository;
    private final LeadServiceItemRepository leadServiceItemRepository;
    private final LeadStageHistoryRepository leadStageHistoryRepository;
    private final CrmUserRepository userRepository;
    private final ContactRepository contactRepository;

    private static final List<LeadStatus> SEQUENTIAL_STAGES = List.of(
            LeadStatus.NEW,
            LeadStatus.CONTACTED,
            LeadStatus.QUALIFIED,
            LeadStatus.CONVERTED
    );

    @Transactional
    public LeadResponse create(UUID organizationId, LeadRequest request) {
        checkDuplicatePlatformLead(organizationId, request, null);
        Lead lead = Lead.builder().organizationId(organizationId).build();
        apply(lead, request);
        return toResponse(leadRepository.save(lead));
    }

    @Transactional(readOnly = true)
    public LeadResponse get(UUID organizationId, UUID leadId) {
        return toResponse(requireLead(organizationId, leadId));
    }

    @Transactional(readOnly = true)
    public Page<LeadResponse> list(UUID organizationId, LeadStatus status, String query, Pageable pageable) {
        return list(organizationId, status, query, pageable, null);
    }

    @Transactional(readOnly = true)
    public Page<LeadResponse> list(UUID organizationId, LeadStatus status, String query, Pageable pageable, UUID assignedToUserId) {
        String normalizedQuery = StringUtils.hasText(query) ? query.trim() : null;
        Page<Lead> page;
        if (assignedToUserId != null) {
            if (normalizedQuery == null) {
                page = status == null
                        ? leadRepository.findAllByOrganizationIdAndAssignedToUserId(organizationId, assignedToUserId, pageable)
                        : leadRepository.findAllByOrganizationIdAndLeadStatusAndAssignedToUserId(organizationId, status, assignedToUserId, pageable);
            } else {
                String lowerPattern = "%" + normalizedQuery.toLowerCase(Locale.ROOT) + "%";
                String rawPattern = "%" + normalizedQuery + "%";
                page = status == null
                        ? leadRepository.searchByOrganizationIdAndAssignee(organizationId, assignedToUserId, lowerPattern, rawPattern, pageable)
                        : leadRepository.searchByOrganizationIdAndStatusAndAssignee(organizationId, status, assignedToUserId, lowerPattern, rawPattern, pageable);
            }
        } else if (normalizedQuery == null) {
            page = status == null
                    ? leadRepository.findAllByOrganizationId(organizationId, pageable)
                    : leadRepository.findAllByOrganizationIdAndLeadStatus(organizationId, status, pageable);
        } else {
            String lowerPattern = "%" + normalizedQuery.toLowerCase(Locale.ROOT) + "%";
            String rawPattern = "%" + normalizedQuery + "%";
            page = status == null
                    ? leadRepository.searchByOrganizationId(organizationId, lowerPattern, rawPattern, pageable)
                    : leadRepository.searchByOrganizationIdAndStatus(organizationId, status, lowerPattern, rawPattern, pageable);
        }
        return page.map(this::toResponse);
    }

    @Transactional
    public LeadResponse update(UUID organizationId, UUID leadId, LeadRequest request) {
        Lead lead = requireLead(organizationId, leadId);
        checkDuplicatePlatformLead(organizationId, request, leadId);
        apply(lead, request);
        return toResponse(leadRepository.save(lead));
    }

    @Transactional
    public void delete(UUID organizationId, UUID leadId) {
        leadRepository.delete(requireLead(organizationId, leadId));
    }

    @Transactional
    public LeadResponse assign(UUID organizationId, UUID leadId, UUID assignedToUserId) {
        Lead lead = requireLead(organizationId, leadId);
        if (assignedToUserId != null) {
            userRepository.findByIdAndOrganizationId(assignedToUserId, organizationId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found: " + assignedToUserId));
        }
        lead.setAssignedToUserId(assignedToUserId);
        return toResponse(leadRepository.save(lead));
    }

    @Transactional
    public List<LeadResponse> bulkAssign(UUID organizationId, List<UUID> leadIds, UUID assignedToUserId) {
        if (assignedToUserId != null) {
            userRepository.findByIdAndOrganizationId(assignedToUserId, organizationId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found: " + assignedToUserId));
        }
        List<Lead> updated = leadIds.stream()
                .map(id -> {
                    Lead lead = requireLead(organizationId, id);
                    lead.setAssignedToUserId(assignedToUserId);
                    return leadRepository.save(lead);
                })
                .toList();
        return updated.stream().map(this::toResponse).toList();
    }

    @Transactional
    public LeadResponse updateStatus(UUID organizationId, UUID leadId, LeadStatus nextStatus, String reason, String changedBy, LocalDate appointmentDate) {
        if (!StringUtils.hasText(reason)) {
            throw new IllegalArgumentException("A reason is required for every lead stage transition.");
        }
        Lead lead = requireLead(organizationId, leadId);
        LeadStatus current = lead.getLeadStatus();

        int currentIdx = SEQUENTIAL_STAGES.indexOf(current);
        int nextIdx = SEQUENTIAL_STAGES.indexOf(nextStatus);
        if (currentIdx == -1 || nextIdx == -1 || nextIdx != currentIdx + 1) {
            throw new IllegalArgumentException(
                    "Invalid stage transition from " + current + " to " + nextStatus
                            + ". Leads must progress sequentially: NEW -> CONTACTED -> QUALIFIED -> CONVERTED.");
        }

        if (nextStatus == LeadStatus.CONVERTED && appointmentDate == null) {
            throw new IllegalArgumentException("An appointment date is required when converting a lead.");
        }

        String actor = StringUtils.hasText(changedBy) ? changedBy.trim() : "Service Desk";

        lead.setLeadStatus(nextStatus);
        if (nextStatus == LeadStatus.CONVERTED) {
            lead.setAppointmentDate(appointmentDate);
            Contact contact = ensureConvertedContact(organizationId, lead);
            lead.setConvertedContactId(contact.getId());
            if (lead.getConvertedAt() == null) {
                lead.setConvertedAt(Instant.now());
            }
        }
        Lead saved = leadRepository.save(lead);

        leadStageHistoryRepository.save(LeadStageHistory.builder()
                .organizationId(organizationId)
                .leadId(leadId)
                .fromStatus(current)
                .toStatus(nextStatus)
                .reason(reason.trim() + (appointmentDate != null ? " (Appointment: " + appointmentDate + ")" : ""))
                .changedBy(actor)
                .build());

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<LeadResponse> listTomorrowAppointments(UUID organizationId) {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        return leadRepository.findAllByOrganizationIdAndAppointmentDate(organizationId, tomorrow)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LeadStageHistoryResponse> listHistory(UUID organizationId, UUID leadId) {
        requireLead(organizationId, leadId);
        return leadStageHistoryRepository
                .findByOrganizationIdAndLeadIdOrderByCreatedAtDesc(organizationId, leadId)
                .stream()
                .map(h -> new LeadStageHistoryResponse(
                        h.getId(), h.getLeadId(), h.getFromStatus(), h.getToStatus(),
                        h.getReason(), h.getChangedBy(), h.getCreatedAt()))
                .toList();
    }

    @Transactional
    public ContactResponse convertToContact(UUID organizationId, UUID leadId) {
        Lead lead = requireLead(organizationId, leadId);
        Contact contact = ensureConvertedContact(organizationId, lead);
        lead.setLeadStatus(LeadStatus.CONVERTED);
        lead.setConvertedContactId(contact.getId());
        if (lead.getConvertedAt() == null) {
            lead.setConvertedAt(Instant.now());
        }
        leadRepository.save(lead);

        return ContactService.toResponse(contact, resolveUserName(organizationId, contact.getOwnerUserId()));
    }

    private Contact ensureConvertedContact(UUID organizationId, Lead lead) {
        return contactRepository
                .findByOrganizationIdAndConvertedFromLeadId(organizationId, lead.getId())
                .orElseGet(() -> contactRepository.save(Contact.builder()
                        .organizationId(organizationId)
                        .firstName(lead.getFirstName())
                        .lastName(lead.getLastName())
                        .email(lead.getEmail())
                        .mobileNumber(lead.getMobileNumber())
                        .preferredLanguage(lead.getPreferredLanguage())
                        .preferredFacility(lead.getPreferredFacility())
                        .lifecycleStage(LifecycleStage.PATIENT)
                        .ownerUserId(lead.getAssignedToUserId())
                        .convertedFromLeadId(lead.getId())
                        .notesSummary(lead.getEnquirySummary())
                        .build()));
    }

    @Transactional(readOnly = true)
    public List<LeadServiceItemResponse> listServices(UUID organizationId, UUID leadId) {
        requireLead(organizationId, leadId);
        return leadServiceItemRepository
                .findByOrganizationIdAndLeadIdOrderByCreatedAtDesc(organizationId, leadId)
                .stream()
                .map(LeadService::toServiceResponse)
                .toList();
    }

    @Transactional
    public LeadServiceItemResponse addService(UUID organizationId, UUID leadId, LeadServiceItemRequest request) {
        requireLead(organizationId, leadId);
        LeadServiceItem item = LeadServiceItem.builder()
                .organizationId(organizationId)
                .leadId(leadId)
                .serviceId(trimToNull(request.serviceId()))
                .serviceName(request.serviceName().trim())
                .category(trimToNull(request.category()))
                .enquiryNotes(trimToNull(request.enquiryNotes()))
                .estimatedValue(request.estimatedValue())
                .status(StringUtils.hasText(request.status()) ? request.status().trim().toUpperCase() : "REQUESTED")
                .addedByUserId(request.addedByUserId())
                .build();
        return toServiceResponse(leadServiceItemRepository.save(item));
    }

    @Transactional
    public void deleteService(UUID organizationId, UUID leadId, UUID serviceId) {
        requireLead(organizationId, leadId);
        LeadServiceItem item = leadServiceItemRepository.findByIdAndOrganizationId(serviceId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead service not found: " + serviceId));
        leadServiceItemRepository.delete(item);
    }

    public Lead requireLead(UUID organizationId, UUID leadId) {
        return leadRepository.findByIdAndOrganizationId(leadId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found: " + leadId));
    }

    private void checkDuplicatePlatformLead(UUID organizationId, LeadRequest request, UUID currentId) {
        if (!StringUtils.hasText(request.marketingPlatform()) || !StringUtils.hasText(request.platformLeadId())) return;
        boolean duplicate = leadRepository.existsByOrganizationIdAndMarketingPlatformAndPlatformLeadId(
                organizationId, request.marketingPlatform().trim(), request.platformLeadId().trim());
        if (duplicate && (currentId == null || leadRepository.findByIdAndOrganizationId(currentId, organizationId)
                .map(existing -> !request.marketingPlatform().trim().equals(existing.getMarketingPlatform())
                        || !request.platformLeadId().trim().equals(existing.getPlatformLeadId()))
                .orElse(true))) {
            throw new IllegalArgumentException("A lead with this marketing platform and platform lead ID already exists.");
        }
    }

    private void apply(Lead lead, LeadRequest request) {
        lead.setFirstName(request.firstName().trim());
        lead.setLastName(trimToNull(request.lastName()));
        lead.setLeadType(trimToNull(request.leadType()));
        lead.setEmail(trimToNull(request.email()));
        lead.setMobileNumber(request.mobileNumber().trim());
        lead.setPreferredContactMethod(trimToNull(request.preferredContactMethod()));
        lead.setPreferredLanguage(trimToNull(request.preferredLanguage()));
        lead.setPreferredFacility(trimToNull(request.preferredFacility()));
        lead.setPreferredService(trimToNull(request.preferredService()));
        lead.setEnquirySummary(trimToNull(request.enquirySummary()));
        lead.setLeadSource(trimToNull(request.leadSource()));
        lead.setCampaign(trimToNull(request.campaign()));
        lead.setReferralDetails(trimToNull(request.referralDetails()));
        lead.setLeadStatus(request.leadStatus() == null ? LeadStatus.NEW : request.leadStatus());
        lead.setOwnerId(request.ownerId());
        lead.setTeamId(request.teamId());
        lead.setMarketingPlatform(trimToNull(request.marketingPlatform()));
        lead.setPlatformLeadId(trimToNull(request.platformLeadId()));
        lead.setCampaignId(trimToNull(request.campaignId()));
        lead.setAdGroupId(trimToNull(request.adGroupId()));
        lead.setAdId(trimToNull(request.adId()));
        lead.setClickId(trimToNull(request.clickId()));
        lead.setConversionValue(request.conversionValue());
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private String resolveUserName(UUID organizationId, UUID userId) {
        if (userId == null) return null;
        return userRepository.findByIdAndOrganizationId(userId, organizationId)
                .map(CrmUser::getFullName)
                .orElse(null);
    }

    private static LeadServiceItemResponse toServiceResponse(LeadServiceItem item) {
        return new LeadServiceItemResponse(
                item.getId(),
                item.getLeadId(),
                item.getServiceId(),
                item.getServiceName(),
                item.getCategory(),
                item.getEnquiryNotes(),
                item.getEstimatedValue(),
                item.getStatus(),
                item.getAddedByUserId(),
                item.getCreatedAt(),
                item.getUpdatedAt()
        );
    }

    private LeadResponse toResponse(Lead lead) {
        return new LeadResponse(lead.getId(), lead.getFirstName(), lead.getLastName(), lead.getLeadType(),
                lead.getEmail(), lead.getMobileNumber(), lead.getPreferredContactMethod(), lead.getPreferredLanguage(),
                lead.getPreferredFacility(), lead.getEnquirySummary(), lead.getLeadSource(), lead.getCampaign(),
                lead.getReferralDetails(), lead.getLeadStatus(), lead.getOwnerId(), lead.getTeamId(),
                lead.getMarketingPlatform(), lead.getPlatformLeadId(), lead.getCampaignId(), lead.getAdGroupId(),
                lead.getAdId(), lead.getClickId(), lead.getConversionValue(), lead.getCreatedAt(), lead.getUpdatedAt(),
                lead.getAssignedToUserId(), resolveUserName(lead.getOrganizationId(), lead.getAssignedToUserId()),
                lead.getConvertedContactId(), lead.getConvertedAt(), lead.getPreferredService(), lead.getAppointmentDate());
    }
}
