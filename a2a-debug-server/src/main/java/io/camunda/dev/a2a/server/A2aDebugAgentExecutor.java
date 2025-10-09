package io.camunda.dev.a2a.server;

import io.a2a.server.agentexecution.AgentExecutor;
import io.a2a.server.agentexecution.RequestContext;
import io.a2a.server.events.EventQueue;
import io.a2a.server.tasks.TaskUpdater;
import io.a2a.spec.JSONRPCError;
import io.a2a.spec.Message;
import io.a2a.spec.Part;
import io.a2a.spec.Task;
import io.a2a.spec.TaskNotCancelableError;
import io.a2a.spec.TaskState;
import io.a2a.spec.TextPart;
import io.a2a.spec.UnsupportedOperationError;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class A2aDebugAgentExecutor implements AgentExecutor {

  private static final Logger LOG = LoggerFactory.getLogger(A2aDebugAgentExecutor.class);

  @Override
  public void execute(RequestContext context, EventQueue eventQueue) throws JSONRPCError {
    final String assignment = extractTextFromMessage(context.getMessage());
    final TaskUpdater updater = new TaskUpdater(context, eventQueue);

    final var task = context.getTask();
    if (task == null) {
      if (assignment.contains("COMPLETE_MESSAGE")) {
        final var completeMessage =
            new Message.Builder()
                .role(Message.Role.AGENT)
                .contextId(context.getContextId())
                .messageId(UUID.randomUUID().toString())
                .parts(List.of(new TextPart("Request was directly completed")))
                .build();

        eventQueue.enqueueEvent(completeMessage);
      } else if (assignment.contains("COMPLETE_TASK")) {
        updater.complete(
            updater.newAgentMessage(
                List.of(new TextPart("Task was directly completed")), Map.of()));
      } else {
        updater.submit();
        updater.startWork(
            updater.newAgentMessage(List.of(new TextPart("Starting work")), Map.of()));
      }
    } else {
      if (task.getStatus().state().isFinal()) {
        LOG.error("Task is already in a final state: {}", task.getStatus().state());
        throw new UnsupportedOperationError(
            null, "Task is already in a final state", null); // TODO why not handled by SDK?
      }

      if (assignment.contains("COMPLETE")) {
        int randomNumber = 1 + (int) (Math.random() * 100);

        updater.addArtifact(
            List.of(new TextPart("Random number: " + randomNumber, null)),
            "random-number",
            "Random number",
            Map.of());
        updater.complete(updater.newAgentMessage(List.of(new TextPart("Task complete")), Map.of()));
      } else {
        updater.startWork(
            updater.newAgentMessage(List.of(new TextPart("Still working...")), Map.of()));
      }
    }
  }

  private String extractTextFromMessage(final Message message) {
    final StringBuilder textBuilder = new StringBuilder();
    if (message.getParts() != null) {
      for (final Part<?> part : message.getParts()) {
        if (part instanceof TextPart textPart) {
          textBuilder.append(textPart.getText());
        }
      }
    }
    return textBuilder.toString();
  }

  @Override
  public void cancel(RequestContext context, EventQueue eventQueue) throws JSONRPCError {
    final Task task = context.getTask();

    if (task.getStatus().state() == TaskState.CANCELED) {
      // task already cancelled
      throw new TaskNotCancelableError();
    }

    if (task.getStatus().state() == TaskState.COMPLETED) {
      // task already completed
      throw new TaskNotCancelableError();
    }

    // cancel the task
    final TaskUpdater updater = new TaskUpdater(context, eventQueue);
    updater.cancel();
  }
}
