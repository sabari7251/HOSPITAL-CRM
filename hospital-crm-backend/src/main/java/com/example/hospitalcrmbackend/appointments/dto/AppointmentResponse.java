package com.example.hospitalcrmbackend.appointments.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record AppointmentResponse(
        UUID id,
        PatientSummary lead,
        String doctorId,
        LocalDate appointmentDate,
        String appointmentTime,
        String serviceType,
        String roomNumber,
        String status,
        String confirmationStatus,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public record PatientSummary(
            UUID id,
            String firstName,
            String lastName
    ) {}
}
