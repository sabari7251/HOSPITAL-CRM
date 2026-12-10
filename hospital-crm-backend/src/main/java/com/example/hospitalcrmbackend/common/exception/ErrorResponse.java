package com.example.hospitalcrmbackend.common.exception;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record ErrorResponse(
        Instant timestamp,
        int status,
        String errorCode,
        String message,
        String requestId,
        Map<String, String> fieldErrors,
        List<String> details
) {
    public static ErrorResponse of(int status, String errorCode, String message) {
        return new ErrorResponse(Instant.now(), status, errorCode, message, null, Map.of(), List.of());
    }

    public static ErrorResponse of(int status, String errorCode, String message, String requestId, List<String> details) {
        return new ErrorResponse(Instant.now(), status, errorCode, message, requestId, Map.of(), details);
    }

    public static ErrorResponse validation(Map<String, String> fieldErrors) {
        return new ErrorResponse(Instant.now(), 400, "VALIDATION_ERROR", "Request validation failed", null, fieldErrors, List.of());
    }
}
