package com.example.hospitalcrmbackend.contacts.service;

import com.example.hospitalcrmbackend.admin.entity.CrmUser;
import com.example.hospitalcrmbackend.admin.repository.CrmUserRepository;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.contacts.dto.ContactRequest;
import com.example.hospitalcrmbackend.contacts.dto.ContactResponse;
import com.example.hospitalcrmbackend.contacts.entity.Contact;
import com.example.hospitalcrmbackend.contacts.entity.LifecycleStage;
import com.example.hospitalcrmbackend.contacts.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;
    private final CrmUserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<ContactResponse> list(
            UUID organizationId,
            LifecycleStage stage,
            String query,
            Pageable pageable
    ) {
        Page<Contact> page;
        if (StringUtils.hasText(query)) {
            String trimmed = query.trim();
            page = contactRepository.searchContacts(
                    organizationId,
                    stage,
                    "%" + trimmed.toLowerCase(Locale.ROOT) + "%",
                    "%" + trimmed + "%",
                    pageable
            );
        } else if (stage != null) {
            page = contactRepository.findAllByOrganizationIdAndLifecycleStage(organizationId, stage, pageable);
        } else {
            page = contactRepository.findAllByOrganizationId(organizationId, pageable);
        }
        return page.map(c -> toResponse(c, resolveUserName(organizationId, c.getOwnerUserId())));
    }

    @Transactional(readOnly = true)
    public ContactResponse get(UUID organizationId, UUID contactId) {
        Contact contact = requireContact(organizationId, contactId);
        return toResponse(contact, resolveUserName(organizationId, contact.getOwnerUserId()));
    }

    @Transactional
    public ContactResponse create(UUID organizationId, ContactRequest request) {
        Contact contact = Contact.builder().organizationId(organizationId).build();
        apply(contact, request);
        Contact saved = contactRepository.save(contact);
        return toResponse(saved, resolveUserName(organizationId, saved.getOwnerUserId()));
    }

    @Transactional
    public ContactResponse update(UUID organizationId, UUID contactId, ContactRequest request) {
        Contact contact = requireContact(organizationId, contactId);
        apply(contact, request);
        Contact saved = contactRepository.save(contact);
        return toResponse(saved, resolveUserName(organizationId, saved.getOwnerUserId()));
    }

    @Transactional
    public ContactResponse updateLifecycle(UUID organizationId, UUID contactId, LifecycleStage stage) {
        Contact contact = requireContact(organizationId, contactId);
        contact.setLifecycleStage(stage);
        Contact saved = contactRepository.save(contact);
        return toResponse(saved, resolveUserName(organizationId, saved.getOwnerUserId()));
    }

    @Transactional
    public void delete(UUID organizationId, UUID contactId) {
        contactRepository.delete(requireContact(organizationId, contactId));
    }

    public Contact requireContact(UUID organizationId, UUID contactId) {
        return contactRepository.findByIdAndOrganizationId(contactId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact not found: " + contactId));
    }

    private String resolveUserName(UUID organizationId, UUID userId) {
        if (userId == null) return null;
        return userRepository.findByIdAndOrganizationId(userId, organizationId)
                .map(CrmUser::getFullName)
                .orElse(null);
    }

    private static void apply(Contact contact, ContactRequest request) {
        contact.setFirstName(request.firstName().trim());
        contact.setLastName(trimToNull(request.lastName()));
        contact.setEmail(trimToNull(request.email()));
        contact.setMobileNumber(request.mobileNumber().trim());
        contact.setAlternatePhone(trimToNull(request.alternatePhone()));
        contact.setDateOfBirth(request.dateOfBirth());
        contact.setGender(trimToNull(request.gender()));
        contact.setAddress(trimToNull(request.address()));
        contact.setCity(trimToNull(request.city()));
        contact.setPreferredLanguage(trimToNull(request.preferredLanguage()));
        contact.setPreferredFacility(trimToNull(request.preferredFacility()));
        contact.setLifecycleStage(request.lifecycleStage() != null ? request.lifecycleStage() : LifecycleStage.LEAD);
        contact.setOwnerUserId(request.ownerUserId());
        contact.setNotesSummary(trimToNull(request.notesSummary()));
    }

    private static String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    public static ContactResponse toResponse(Contact c, String ownerUserName) {
        return new ContactResponse(
                c.getId(),
                c.getFirstName(),
                c.getLastName(),
                c.getEmail(),
                c.getMobileNumber(),
                c.getAlternatePhone(),
                c.getDateOfBirth(),
                c.getGender(),
                c.getAddress(),
                c.getCity(),
                c.getPreferredLanguage(),
                c.getPreferredFacility(),
                c.getLifecycleStage(),
                c.getOwnerUserId(),
                ownerUserName,
                c.getConvertedFromLeadId(),
                c.getNotesSummary(),
                c.getCreatedAt(),
                c.getUpdatedAt()
        );
    }
}
