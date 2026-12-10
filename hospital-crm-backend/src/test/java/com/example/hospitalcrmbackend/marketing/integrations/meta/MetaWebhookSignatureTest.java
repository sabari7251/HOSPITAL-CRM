package com.example.hospitalcrmbackend.marketing.integrations.meta;

import com.example.hospitalcrmbackend.marketing.integrations.meta.config.MetaProperties;
import org.junit.jupiter.api.Test;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import static org.assertj.core.api.Assertions.assertThat;

class MetaWebhookSignatureTest {
    @Test void validatesHmacAndRejectsModifiedPayload() throws Exception {
        MetaProperties p=new MetaProperties(); p.setAppSecret("test-app-secret");
        MetaWebhookController controller=new MetaWebhookController(p,null,null);
        byte[] body="{\"object\":\"page\"}".getBytes(StandardCharsets.UTF_8);
        Mac mac=Mac.getInstance("HmacSHA256"); mac.init(new SecretKeySpec(p.getAppSecret().getBytes(StandardCharsets.UTF_8),"HmacSHA256"));
        String signature="sha256="+HexFormat.of().formatHex(mac.doFinal(body));
        assertThat(controller.verifySignature(body,signature)).isTrue();
        assertThat(controller.verifySignature("modified".getBytes(StandardCharsets.UTF_8),signature)).isFalse();
    }
}
