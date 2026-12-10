package com.example.hospitalcrmbackend.marketing.auth;

import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;
import com.example.hospitalcrmbackend.marketing.integrations.google.config.GoogleAdsProperties;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Encrypts and decrypts OAuth credentials at rest using AES-256-GCM.
 */
@Service
public class TokenService {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_IV_LENGTH_BYTES = 12;
    private static final int GCM_TAG_LENGTH_BITS = 128;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final GoogleAdsProperties properties;

    public TokenService(GoogleAdsProperties properties) {
        this.properties = properties;
    }

    public String encrypt(String plaintext) {
        if (!StringUtils.hasText(plaintext)) {
            return null;
        }
        try {
            SecretKey key = resolveSecretKey();
            byte[] iv = new byte[GCM_IV_LENGTH_BYTES];
            SECURE_RANDOM.nextBytes(iv);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
            byte[] ciphertext = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));

            ByteBuffer buffer = ByteBuffer.allocate(iv.length + ciphertext.length);
            buffer.put(iv);
            buffer.put(ciphertext);
            return Base64.getEncoder().encodeToString(buffer.array());
        } catch (GoogleAdsIntegrationException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "TOKEN_ENCRYPTION_FAILED",
                    "Failed to encrypt OAuth token."
            );
        }
    }

    public String decrypt(String encryptedValue) {
        if (!StringUtils.hasText(encryptedValue)) {
            return null;
        }
        try {
            SecretKey key = resolveSecretKey();
            byte[] decoded = Base64.getDecoder().decode(encryptedValue);
            if (decoded.length <= GCM_IV_LENGTH_BYTES) {
                throw new IllegalArgumentException("Malformed encrypted payload.");
            }
            byte[] iv = new byte[GCM_IV_LENGTH_BYTES];
            byte[] ciphertext = new byte[decoded.length - GCM_IV_LENGTH_BYTES];
            ByteBuffer buffer = ByteBuffer.wrap(decoded);
            buffer.get(iv);
            buffer.get(ciphertext);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
            byte[] plaintext = cipher.doFinal(ciphertext);
            return new String(plaintext, StandardCharsets.UTF_8);
        } catch (GoogleAdsIntegrationException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "TOKEN_DECRYPTION_FAILED",
                    "Failed to decrypt stored OAuth token."
            );
        }
    }

    private SecretKey resolveSecretKey() {
        String configuredKey = properties.getTokenEncryptionKey();
        if (!StringUtils.hasText(configuredKey)) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "ENCRYPTION_KEY_MISSING",
                    "GOOGLE_ADS_TOKEN_ENCRYPTION_KEY is not configured."
            );
        }
        try {
            byte[] raw;
            try {
                raw = Base64.getDecoder().decode(configuredKey.trim());
            } catch (IllegalArgumentException notBase64) {
                raw = configuredKey.getBytes(StandardCharsets.UTF_8);
            }
            // Normalize any passphrase/key material to a 256-bit AES key via SHA-256 if not already 32 bytes
            byte[] keyBytes = raw.length == 32
                    ? raw
                    : MessageDigest.getInstance("SHA-256").digest(raw);
            return new SecretKeySpec(keyBytes, "AES");
        } catch (Exception ex) {
            throw new GoogleAdsIntegrationException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "INVALID_ENCRYPTION_KEY",
                    "Failed to derive AES-256 key from GOOGLE_ADS_TOKEN_ENCRYPTION_KEY."
            );
        }
    }
}
