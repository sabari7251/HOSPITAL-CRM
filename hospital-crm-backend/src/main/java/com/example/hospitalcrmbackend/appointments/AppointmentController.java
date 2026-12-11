package com.example.hospitalcrmbackend.appointments;

import com.example.hospitalcrmbackend.appointments.dto.AppointmentRequest;
import com.example.hospitalcrmbackend.appointments.dto.AppointmentResponse;
import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final OrganizationContext organizationContext;

    @GetMapping
    public ResponseEntity<Page<AppointmentResponse>> list(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(appointmentService.list(organizationContext.requireOrganizationId(), pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(appointmentService.getById(organizationContext.requireOrganizationId(), id));
    }

    @PostMapping
    public ResponseEntity<AppointmentResponse> create(@Valid @RequestBody AppointmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(appointmentService.create(organizationContext.requireOrganizationId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AppointmentResponse> update(@PathVariable UUID id, @Valid @RequestBody AppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.update(organizationContext.requireOrganizationId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        appointmentService.delete(organizationContext.requireOrganizationId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<AppointmentResponse> confirm(@PathVariable UUID id) {
        return ResponseEntity.ok(appointmentService.confirm(organizationContext.requireOrganizationId(), id));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<AppointmentResponse> cancel(@PathVariable UUID id,
                                                      @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(appointmentService.cancel(organizationContext.requireOrganizationId(), id, reason));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<AppointmentResponse> complete(@PathVariable UUID id,
                                                        @RequestParam(required = false) String outcomeNotes) {
        return ResponseEntity.ok(appointmentService.complete(organizationContext.requireOrganizationId(), id, outcomeNotes));
    }

    @PostMapping("/{id}/reschedule")
    public ResponseEntity<AppointmentResponse> reschedule(@PathVariable UUID id,
                                                          @RequestParam LocalDate newDate,
                                                          @RequestParam String newTime) {
        return ResponseEntity.ok(appointmentService.reschedule(organizationContext.requireOrganizationId(), id, newDate, newTime));
    }
}
