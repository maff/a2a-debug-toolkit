package io.camunda.tmp.a2adebugclient;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class A2aClientConfiguration {

    @Bean
    public A2aClientFactory a2aClientFactory(ConnectionConfigProperties configProperties) {
        return new A2aClientFactory(configProperties.agentUrl());
    }
}
