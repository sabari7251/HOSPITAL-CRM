package com.example.hospitalcrmbackend.admin.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record AdEngineConfigRequest(
        Boolean enabled,
        @Size(max = 128) String accountId,
        @Size(max = 128) String businessOrManagerId,
        @Size(max = 128) String pixelOrConversionId,
        @Size(max = 512) String webhookUrl,
        @Min(5) Integer syncIntervalMinutes,
        String extraConfigJson
) {}
