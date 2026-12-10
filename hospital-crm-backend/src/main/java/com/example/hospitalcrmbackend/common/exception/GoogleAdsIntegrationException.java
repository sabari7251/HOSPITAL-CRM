package com.example.hospitalcrmbackend.common.exception;

import org.springframework.http.HttpStatus;

import java.util.List;

public class GoogleAdsIntegrationException extends RuntimeException {

    private final HttpStatus status;
    private final String errorCode;
    private final String requestId;
    private final List<String> details;

    public GoogleAdsIntegrationException(HttpStatus status, String errorCode, String message) {
        this(status, errorCode, message, null, List.of());
    }

    public GoogleAdsIntegrationException(HttpStatus status,
                                         String errorCode,
                                         String message,
                                         String requestId,
                                         List<String> details) {
        super(message);
        this.status = status;
        this.errorCode = errorCode;
        this.requestId = requestId;
        this.details = details == null ? List.of() : List.copyOf(details);
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public String getRequestId() {
        return requestId;
    }

    public List<String> getDetails() {
        return details;
    }
}
