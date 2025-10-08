package io.camunda.tmp.a2adebugclient;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app")
public record ConnectionConfigProperties(@NotBlank String agentUrl) {
}
