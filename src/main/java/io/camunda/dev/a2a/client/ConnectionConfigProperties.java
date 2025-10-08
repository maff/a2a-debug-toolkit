package io.camunda.dev.a2a.client;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app")
public record ConnectionConfigProperties(@NotBlank String agentUrl) {
}
