package com.example.hospitalcrmbackend.marketing.auth.repository;

import com.example.hospitalcrmbackend.marketing.auth.entity.OAuthStateToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface OAuthStateTokenRepository extends JpaRepository<OAuthStateToken, UUID> {
    Optional<OAuthStateToken> findByStateToken(String stateToken);
}
