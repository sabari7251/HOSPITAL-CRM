package com.example.hospitalcrmbackend.marketing.integrations.google;

import com.example.hospitalcrmbackend.common.exception.ResourceNotFoundException;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.BudgetResponse;
import com.example.hospitalcrmbackend.marketing.integrations.google.dto.CreateBudgetRequest;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsAccount;
import com.example.hospitalcrmbackend.marketing.integrations.google.entity.GoogleAdsCampaignBudget;
import com.example.hospitalcrmbackend.marketing.integrations.google.repository.GoogleAdsCampaignBudgetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GoogleAdsBudgetService {

    private static final BigDecimal MICROS_PER_UNIT = BigDecimal.valueOf(1_000_000L);

    private final GoogleAdsAccountService accountService;
    private final GoogleAdsService googleAdsService;
    private final GoogleAdsCampaignBudgetRepository budgetRepository;

    @Transactional
    public BudgetResponse createBudget(UUID organizationId, CreateBudgetRequest request) {
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        long amountMicros = toMicros(request.dailyAmount());
        String deliveryMethod = StringUtils.hasText(request.deliveryMethod()) ? request.deliveryMethod() : "STANDARD";
        boolean explicitlyShared = Boolean.TRUE.equals(request.explicitlyShared());

        GoogleAdsService.CreatedResource created = googleAdsService.createCampaignBudget(
                organizationId,
                account.getCustomerId(),
                request.name().trim(),
                amountMicros,
                deliveryMethod,
                explicitlyShared
        );

        GoogleAdsCampaignBudget entity = GoogleAdsCampaignBudget.builder()
                .organizationId(organizationId)
                .googleAdsAccountId(account.getId())
                .googleBudgetId(created.id())
                .resourceName(created.resourceName())
                .name(request.name().trim())
                .amountMicros(amountMicros)
                .deliveryMethod(deliveryMethod)
                .explicitlyShared(explicitlyShared)
                .status("ENABLED")
                .build();

        return toResponse(budgetRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public BudgetResponse getBudget(UUID organizationId, UUID budgetId) {
        GoogleAdsCampaignBudget budget = requireBudget(organizationId, budgetId);
        return toResponse(budget);
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> listBudgets(UUID organizationId) {
        GoogleAdsAccount account = accountService.requireSelectedAccount(organizationId);
        return budgetRepository.findAllByOrganizationIdAndGoogleAdsAccountId(organizationId, account.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public GoogleAdsCampaignBudget requireBudget(UUID organizationId, UUID budgetId) {
        return budgetRepository.findByIdAndOrganizationId(budgetId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign budget not found: " + budgetId));
    }

    private long toMicros(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Budget dailyAmount must be positive.");
        }
        return amount.multiply(MICROS_PER_UNIT).setScale(0, RoundingMode.HALF_UP).longValueExact();
    }

    private BudgetResponse toResponse(GoogleAdsCampaignBudget budget) {
        BigDecimal dailyAmount = BigDecimal.valueOf(budget.getAmountMicros())
                .divide(MICROS_PER_UNIT, 2, RoundingMode.HALF_UP);
        return new BudgetResponse(
                budget.getId(),
                budget.getOrganizationId(),
                budget.getGoogleAdsAccountId(),
                budget.getGoogleBudgetId(),
                budget.getResourceName(),
                budget.getName(),
                budget.getAmountMicros(),
                dailyAmount,
                budget.getDeliveryMethod(),
                budget.isExplicitlyShared(),
                budget.getStatus(),
                budget.getCreatedAt()
        );
    }
}
