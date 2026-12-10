package com.example.hospitalcrmbackend.marketing.reporting.dto;

import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record ReportingSyncRequest(MarketingProvider provider,@NotNull LocalDate from,@NotNull LocalDate to) { }
