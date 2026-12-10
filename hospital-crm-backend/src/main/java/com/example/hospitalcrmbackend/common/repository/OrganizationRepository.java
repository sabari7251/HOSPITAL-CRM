package com.example.hospitalcrmbackend.common.repository;

import com.example.hospitalcrmbackend.common.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface OrganizationRepository extends JpaRepository<Organization, UUID> {
}
