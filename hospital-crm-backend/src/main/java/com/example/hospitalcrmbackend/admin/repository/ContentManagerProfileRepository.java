package com.example.hospitalcrmbackend.admin.repository;

import com.example.hospitalcrmbackend.admin.entity.ContentManagerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ContentManagerProfileRepository extends JpaRepository<ContentManagerProfile, UUID> {
    Optional<ContentManagerProfile> findByUserId(UUID userId);
}
