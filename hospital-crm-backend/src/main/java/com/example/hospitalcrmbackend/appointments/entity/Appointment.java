package com.example.hospitalcrmbackend.appointments.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "appointments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Appointment {

    @Id
    private UUID id;

    @Column(name = "organization_id", nullable = false, updatable = false)
    private UUID organizationId;

    @Column(name = "patient_id", nullable = false)
    private UUID patientId;

    @Column(name = "patient_first_name", length = 120)
    private String patientFirstName;

    @Column(name = "patient_last_name", length = 120)
    private String patientLastName;

    @Column(name = "doctor_id", length = 64)
    private String doctorId;

    @Column(name = "appointment_date", nullable = false)
    private LocalDate appointmentDate;

    @Column(name = "appointment_time", nullable = false, length = 16)
    private String appointmentTime;

    @Column(name = "service_type", length = 100)
    private String serviceType;

    @Column(name = "room_number", length = 64)
    private String roomNumber;

    @Column(nullable = false, length = 32)
    @Builder.Default
    private String status = "SCHEDULED";

    @Column(name = "confirmation_status", nullable = false, length = 32)
    @Builder.Default
    private String confirmationStatus = "PENDING";

    @Column(columnDefinition = "text")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (id == null) id = UUID.randomUUID();
        if (status == null) status = "SCHEDULED";
        if (confirmationStatus == null) confirmationStatus = "PENDING";
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
