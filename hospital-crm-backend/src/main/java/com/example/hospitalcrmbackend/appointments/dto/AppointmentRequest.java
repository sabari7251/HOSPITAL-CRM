package com.example.hospitalcrmbackend.appointments.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record AppointmentRequest(
        @NotNull PatientRef lead,
        String doctorId,
        @NotNull LocalDate appointmentDate,
        @NotBlank String appointmentTime,
        String serviceType,
        String roomNumber,
        String status,
        String confirmationStatus,
        String notes
) {
    public record PatientRef(
            @NotNull UUID id,
            String firstName,
            String lastName
    ) {}
}
