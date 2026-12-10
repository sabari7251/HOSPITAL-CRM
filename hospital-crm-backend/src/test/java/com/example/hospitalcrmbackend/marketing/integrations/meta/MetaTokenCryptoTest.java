package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class MetaTokenCryptoTest {
    @Test void encryptsWithRandomIvAndDecrypts(){
        MetaProperties p=new MetaProperties(); p.setTokenEncryptionKey("test-only-secret-material-for-meta-encryption");
        MetaTokenCrypto crypto=new MetaTokenCrypto(p);
        String a=crypto.encrypt("token-value"); String b=crypto.encrypt("token-value");
        assertThat(a).isNotEqualTo(b); assertThat(crypto.decrypt(a)).isEqualTo("token-value");
    }
    @Test void refusesMissingKey(){
        assertThatThrownBy(()->new MetaTokenCrypto(new MetaProperties()).encrypt("secret"))
                .hasMessageContaining("META_TOKEN_ENCRYPTION_KEY");
    }
}
