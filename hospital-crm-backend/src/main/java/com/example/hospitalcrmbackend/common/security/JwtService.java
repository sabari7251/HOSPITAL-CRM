package com.example.hospitalcrmbackend.common.security;

import com.example.hospitalcrmbackend.admin.entity.CrmUser;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(
            @Value("${jwt.secret:hospital-crm-jwt-signing-secret-key-2026-change-in-prod-32bytes}") String secret,
            @Value("${jwt.expiration-ms:86400000}") long expirationMs) {
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            byte[] padded = new byte[32];
            System.arraycopy(keyBytes, 0, padded, 0, keyBytes.length);
            keyBytes = padded;
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        this.expirationMs = expirationMs;
    }

    public String generateToken(CrmUser user, List<String> allowedPages) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        String role = "ROLE_" + user.getDepartment().name();
        return Jwts.builder()
                .subject(user.getId().toString())
                .claim("orgId", user.getOrganizationId().toString())
                .claim("email", user.getEmail())
                .claim("fullName", user.getFullName())
                .claim("department", user.getDepartment().name())
                .claim("role", role)
                .claim("pages", allowedPages)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(signingKey)
                .compact();
    }

    public Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
