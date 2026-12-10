package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import com.example.hospitalcrmbackend.common.exception.GoogleAdsIntegrationException;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

@Component
public class MetaTokenCrypto {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final MetaProperties properties;
    public MetaTokenCrypto(MetaProperties properties) { this.properties = properties; }

    public String encrypt(String value) { return crypt(value, Cipher.ENCRYPT_MODE); }
    public String decrypt(String value) { return crypt(value, Cipher.DECRYPT_MODE); }
    private String crypt(String value, int mode) {
        if (value == null) return null;
        String configured = properties.getTokenEncryptionKey();
        if (!StringUtils.hasText(configured)) throw new GoogleAdsIntegrationException(HttpStatus.INTERNAL_SERVER_ERROR, "META_ENCRYPTION_KEY_MISSING", "META_TOKEN_ENCRYPTION_KEY is not configured.");
        try {
            byte[] key = MessageDigest.getInstance("SHA-256").digest(configured.getBytes(StandardCharsets.UTF_8));
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            if (mode == Cipher.ENCRYPT_MODE) {
                byte[] iv = new byte[12]; RANDOM.nextBytes(iv);
                cipher.init(mode, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
                byte[] encrypted = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
                return Base64.getEncoder().encodeToString(ByteBuffer.allocate(iv.length + encrypted.length).put(iv).put(encrypted).array());
            }
            byte[] bytes = Base64.getDecoder().decode(value);
            if (bytes.length <= 12) throw new IllegalArgumentException();
            byte[] iv = java.util.Arrays.copyOfRange(bytes, 0, 12);
            cipher.init(mode, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
            return new String(cipher.doFinal(bytes, 12, bytes.length - 12), StandardCharsets.UTF_8);
        } catch (Exception ex) {
            throw new GoogleAdsIntegrationException(HttpStatus.INTERNAL_SERVER_ERROR, "META_TOKEN_CRYPTO_FAILED", "Unable to process stored Meta token.");
        }
    }
}
