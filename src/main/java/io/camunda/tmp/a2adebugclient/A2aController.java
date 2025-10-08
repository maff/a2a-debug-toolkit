package io.camunda.tmp.a2adebugclient;

import io.a2a.client.ClientEvent;
import io.a2a.spec.Message;
import io.a2a.spec.Task;
import io.a2a.spec.TaskQueryParams;
import io.a2a.spec.TextPart;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
public class A2aController {
    private final A2aClientFactory a2aClientFactory;

    public A2aController(A2aClientFactory a2aClientFactory) {
        this.a2aClientFactory = a2aClientFactory;
    }

    @GetMapping("/tasks/{taskId}")
    public Task getTask(@PathVariable String taskId) throws Exception {
        try {
            final var client = a2aClientFactory.getClient();
            final var taskQueryParams = new TaskQueryParams(taskId);

            final var task = client.getTask(taskQueryParams);
            if (task == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found: " + taskId);
            }
            return task;
        } catch (Exception e) {
            // Check if it's a task not found error
            if (e.getMessage() != null && e.getMessage().contains("not found")) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found: " + taskId, e);
            }
            throw e;
        }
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
