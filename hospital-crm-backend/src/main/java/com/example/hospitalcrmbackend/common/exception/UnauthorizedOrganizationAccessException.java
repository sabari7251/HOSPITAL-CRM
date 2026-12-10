package com.example.hospitalcrmbackend.common.exception;

public class UnauthorizedOrganizationAccessException extends RuntimeException {
    public UnauthorizedOrganizationAccessException(String message) {
        super(message);
    }
}
