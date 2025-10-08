package io.camunda.tmp.a2adebugclient;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(ConnectionConfigProperties.class)
public class A2aDebugClientApplication {

    public static void main(String[] args) {
        SpringApplication.run(A2aDebugClientApplication.class, args);
    }

}
