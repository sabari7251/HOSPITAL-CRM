package com.example.hospitalcrmbackend.appointments;

import com.example.hospitalcrmbackend.appointments.dto.AppointmentRequest;
import com.example.hospitalcrmbackend.appointments.dto.AppointmentResponse;
import com.example.hospitalcrmbackend.appointments.entity.Appointment;
import com.example.hospitalcrmbackend.appointments.repository.AppointmentRepository;
import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;

    @Transactional(readOnly = true)
    public Page<AppointmentResponse> list(UUID organizationId, Pageable pageable) {
        return appointmentRepository
                .findByOrganizationIdOrderByAppointmentDateAscAppointmentTimeAsc(organizationId, pageable)
                .map(AppointmentService::toResponse);
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getById(UUID organizationId, UUID id) {
        return toResponse(requireAppointment(organizationId, id));
    }

    @Transactional
    public AppointmentResponse create(UUID organizationId, AppointmentRequest request) {
        Appointment entity = Appointment.builder()
                .organizationId(organizationId)
                .patientId(request.lead().id())
                .patientFirstName(trimToNull(request.lead().firstName()))
                .patientLastName(trimToNull(request.lead().lastName()))
                .doctorId(trimToNull(request.doctorId()))
                .appointmentDate(request.appointmentDate())
                .appointmentTime(request.appointmentTime().trim())
                .serviceType(StringUtils.hasText(request.serviceType()) ? request.serviceType().trim() : "Consultation")
                .roomNumber(trimToNull(request.roomNumber()))
                .status(StringUtils.hasText(request.status()) ? request.status().trim().toUpperCase() : "SCHEDULED")
                .confirmationStatus(StringUtils.hasText(request.confirmationStatus()) ? request.confirmationStatus().trim().toUpperCase() : "PENDING")
                .notes(trimToNull(request.notes()))
                .build();
        return toResponse(appointmentRepository.save(entity));
    }

    @Transactional
    public AppointmentResponse update(UUID organizationId, UUID id, AppointmentRequest request) {
        Appointment entity = requireAppointment(organizationId, id);
        entity.setPatientId(request.lead().id());
        entity.setPatientFirstName(trimToNull(request.lead().firstName()));
        entity.setPatientLastName(trimToNull(request.lead().lastName()));
        entity.setDoctorId(trimToNull(request.doctorId()));
        entity.setAppointmentDate(request.appointmentDate());
        entity.setAppointmentTime(request.appointmentTime().trim());
        entity.setServiceType(StringUtils.hasText(request.serviceType()) ? request.serviceType().trim() : entity.getServiceType());
        entity.setRoomNumber(trimToNull(request.roomNumber()));
        if (StringUtils.hasText(request.status())) {
            entity.setStatus(request.status().trim().toUpperCase());
        }
        if (StringUtils.hasText(request.confirmationStatus())) {
            entity.setConfirmationStatus(request.confirmationStatus().trim().toUpperCase());
        }
        entity.setNotes(trimToNull(request.notes()));
        return toResponse(appointmentRepository.save(entity));
    }

    @Transactional
    public void delete(UUID organizationId, UUID id) {
        appointmentRepository.delete(requireAppointment(organizationId, id));
    }

    @Transactional
    public AppointmentResponse confirm(UUID organizationId, UUID id) {
        Appointment entity = requireAppointment(organizationId, id);
        entity.setStatus("CONFIRMED");
        entity.setConfirmationStatus("CONFIRMED");
        return toResponse(appointmentRepository.save(entity));
    }

    @Transactional
    public AppointmentResponse cancel(UUID organizationId, UUID id, String reason) {
        Appointment entity = requireAppointment(organizationId, id);
        entity.setStatus("CANCELLED");
        if (StringUtils.hasText(reason)) {
            entity.setNotes(reason.trim());
        }
        return toResponse(appointmentRepository.save(entity));
    }

    @Transactional
    public AppointmentResponse complete(UUID organizationId, UUID id, String outcomeNotes) {
        Appointment entity = requireAppointment(organizationId, id);
        entity.setStatus("COMPLETED");
        if (StringUtils.hasText(outcomeNotes)) {
            entity.setNotes(outcomeNotes.trim());
        }
        return toResponse(appointmentRepository.save(entity));
    }

    @Transactional
    public AppointmentResponse reschedule(UUID organizationId, UUID id, LocalDate newDate, String newTime) {
        Appointment entity = requireAppointment(organizationId, id);
        entity.setAppointmentDate(newDate);
        entity.setAppointmentTime(newTime.trim());
        entity.setStatus("SCHEDULED");
        return toResponse(appointmentRepository.save(entity));
    }

    private Appointment requireAppointment(UUID organizationId, UUID id) {
        return appointmentRepository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + id));
    }

    private static String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private static AppointmentResponse toResponse(Appointment a) {
        return new AppointmentResponse(
                a.getId(),
                new AppointmentResponse.PatientSummary(a.getPatientId(), a.getPatientFirstName(), a.getPatientLastName()),
                a.getDoctorId(),
                a.getAppointmentDate(),
                a.getAppointmentTime(),
                a.getServiceType(),
                a.getRoomNumber(),
                a.getStatus(),
                a.getConfirmationStatus(),
                a.getNotes(),
                a.getCreatedAt(),
                a.getUpdatedAt()
        );
    }
}
