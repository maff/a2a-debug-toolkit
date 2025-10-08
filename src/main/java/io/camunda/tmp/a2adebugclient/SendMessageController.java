package io.camunda.tmp.a2adebugclient;

import io.a2a.A2A;
import io.a2a.client.Client;
import io.a2a.client.ClientEvent;
import io.a2a.client.config.ClientConfig;
import io.a2a.client.transport.jsonrpc.JSONRPCTransport;
import io.a2a.client.transport.jsonrpc.JSONRPCTransportConfig;
import io.a2a.spec.Message;
import io.a2a.spec.TextPart;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

@RestController
public class SendMessageController {
    @GetMapping("/send-message")
    public ClientEvent sendMessage(
        @RequestParam(required = false) String contextId,
        @RequestParam(required = false) String taskId,
        @RequestParam String message
    ) throws Exception {
        CompletableFuture<ClientEvent> future = new CompletableFuture<>();

        final var agentCard = A2A.getAgentCard("http://localhost:11001");
        final var client = Client.builder(agentCard)
            .clientConfig(new ClientConfig.Builder().setStreaming(false).setPolling(true).build())
            .withTransport(JSONRPCTransport.class, new JSONRPCTransportConfig())
            .addConsumer((event, ignored) -> {
                future.complete(event);
            })
            .build();

        client.sendMessage(
            new Message.Builder()
                .role(Message.Role.USER)
                .messageId(UUID.randomUUID().toString())
                .contextId(contextId)
                .taskId(taskId)
                .parts(new TextPart(message))
                .build()
        );

        final var event = future.get(30, TimeUnit.SECONDS);
        return event;
    }
}
