package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.security.OrganizationContext;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.BudgetResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateBudgetRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/marketing/google/budgets")
@RequiredArgsConstructor
public class GoogleAdsBudgetController {

    private final GoogleAdsBudgetService budgetService;
    private final OrganizationContext organizationContext;

    @PostMapping
    public ResponseEntity<BudgetResponse> createBudget(@Valid @RequestBody CreateBudgetRequest request) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED).body(budgetService.createBudget(organizationId, request));
    }

    @GetMapping("/{budgetId}")
    public ResponseEntity<BudgetResponse> getBudget(@PathVariable UUID budgetId) {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(budgetService.getBudget(organizationId, budgetId));
    }

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> listBudgets() {
        UUID organizationId = organizationContext.requireOrganizationId();
        return ResponseEntity.ok(budgetService.listBudgets(organizationId));
    }
}
