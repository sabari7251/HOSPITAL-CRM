package com.example.hospitalcrmbackend.admin.repository;

import com.example.hospitalcrmbackend.admin.entity.ServiceDeskProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ServiceDeskProfileRepository extends JpaRepository<ServiceDeskProfile, UUID> {
    Optional<ServiceDeskProfile> findByUserId(UUID userId);
}
