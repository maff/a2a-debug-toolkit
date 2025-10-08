package io.camunda.tmp.a2adebugclient;

import io.a2a.client.ClientEvent;
import io.a2a.spec.Message;
import io.a2a.spec.TextPart;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

@RestController
public class SendMessageController {
    private final A2aClientFactory a2aClientFactory;

    public SendMessageController(A2aClientFactory a2aClientFactory) {
        this.a2aClientFactory = a2aClientFactory;
    }

    @PostMapping("/send-message")
    public ClientEvent sendMessage(
        @RequestBody @Valid SendMessageRequest request
    ) throws Exception {
        final var message = new Message.Builder()
            .role(Message.Role.USER)
            .messageId(UUID.randomUUID().toString())
            .contextId(request.contextId())
            .taskId(request.taskId())
            .parts(new TextPart(request.message()))
            .build();

        final var client = a2aClientFactory.getClient();
        final var future = new CompletableFuture<ClientEvent>();

        client.sendMessage(
            message,
            List.of((event, ignored) -> future.complete(event)),
            (throwable) -> {
            }
        );

        final var event = future.get(30, TimeUnit.SECONDS);
        return event;
    }

    public record SendMessageRequest(
        String contextId,
        String taskId,
        @NotBlank String message
    ) {
    }
}
