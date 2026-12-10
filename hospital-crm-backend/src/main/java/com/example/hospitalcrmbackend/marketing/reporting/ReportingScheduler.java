package com.example.hospitalcrmbackend.marketing.reporting;

import com.example.hospitalcrmbackend.marketing.auth.entity.MarketingProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDate;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReportingScheduler {
    private final ReportingService reportingService;
    @Value("${marketing.reporting.lookback-days:30}") private int lookbackDays;

    @Scheduled(cron="${marketing.reporting.sync-cron:0 15 */4 * * *}")
    public void syncRecentMetrics() {
        LocalDate to=LocalDate.now().minusDays(1);
        LocalDate from=to.minusDays(Math.max(1,lookbackDays)-1L);
        for(MarketingProvider provider:new MarketingProvider[]{MarketingProvider.GOOGLE,MarketingProvider.META}) {
            try { reportingService.syncConnected(provider,from,to); }
            catch(RuntimeException ex) { log.warn("Scheduled {} reporting sync failed: {}",provider,ex.getMessage()); }
        }
    }
}
