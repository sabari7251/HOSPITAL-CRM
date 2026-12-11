package com.example.hospitalcrmbackend.auth;

import com.example.hospitalcrmbackend.auth.dto.AuthResponse;
import com.example.hospitalcrmbackend.auth.dto.LoginRequest;
import com.example.hospitalcrmbackend.auth.dto.RegisterAdminRequest;
import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final OrganizationContext organizationContext;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register-admin")
    public ResponseEntity<AuthResponse> registerAdmin(@Valid @RequestBody RegisterAdminRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerAdmin(request));
    }

    @GetMapping("/admin-exists")
    public ResponseEntity<Map<String, Boolean>> adminExists(@RequestParam(required = false) UUID organizationId) {
        return ResponseEntity.ok(Map.of("exists", authService.adminExists(organizationId)));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse.AuthUserDto> me() {
        return ResponseEntity.ok(authService.me(
                organizationContext.requireOrganizationId(),
                organizationContext.requireUserId()));
    }
}
