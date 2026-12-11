package com.example.hospitalcrmbackend.appointments.repository;

import com.example.hospitalcrmbackend.appointments.entity.Appointment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {
    Page<Appointment> findByOrganizationIdOrderByAppointmentDateAscAppointmentTimeAsc(UUID organizationId, Pageable pageable);
    Optional<Appointment> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
