package com.example.hospitalcrmbackend.admin.repository;

import com.example.hospitalcrmbackend.admin.entity.ManagerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ManagerProfileRepository extends JpaRepository<ManagerProfile, UUID> {
    Optional<ManagerProfile> findByUserId(UUID userId);
}
