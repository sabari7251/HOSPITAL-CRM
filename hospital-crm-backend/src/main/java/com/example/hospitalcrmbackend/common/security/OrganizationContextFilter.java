package com.example.hospitalcrmbackend.common.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

/**
 * Resolves organization-scoped authentication context from the incoming CRM gateway headers
 * when an upstream JWT/session filter has not already populated {@link OrganizationPrincipal}.
 */
@Component
public class OrganizationContextFilter extends OncePerRequestFilter {

    public static final String HEADER_ORGANIZATION_ID = "X-Organization-Id";
    public static final String HEADER_USER_ID = "X-User-Id";
    public static final String HEADER_USER_ROLE = "X-User-Role";

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        var existingAuth = SecurityContextHolder.getContext().getAuthentication();
        if (existingAuth == null || !(existingAuth.getPrincipal() instanceof OrganizationPrincipal)) {
            String orgHeader = request.getHeader(HEADER_ORGANIZATION_ID);
            if (StringUtils.hasText(orgHeader)) {
                try {
                    UUID orgId = UUID.fromString(orgHeader.trim());
                    String userId = StringUtils.hasText(request.getHeader(HEADER_USER_ID))
                            ? request.getHeader(HEADER_USER_ID).trim()
                            : "crm-user";
                    String role = StringUtils.hasText(request.getHeader(HEADER_USER_ROLE))
                            ? request.getHeader(HEADER_USER_ROLE).trim()
                            : "ROLE_USER";
                    OrganizationPrincipal principal = new OrganizationPrincipal(orgId, userId, role);
                    var auth = new UsernamePasswordAuthenticationToken(
                            principal,
                            null,
                            List.of(new SimpleGrantedAuthority(role))
                    );
                    SecurityContextHolder.getContext().setAuthentication(auth);
                } catch (IllegalArgumentException ex) {
                    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"error\":\"INVALID_ORGANIZATION_HEADER\",\"message\":\"Invalid X-Organization-Id UUID\"}");
                    return;
                }
            }
        }
        filterChain.doFilter(request, response);
    }
}
