package org.acme;

import io.a2a.server.agentexecution.AgentExecutor;
import io.a2a.server.agentexecution.RequestContext;
import io.a2a.server.events.EventQueue;
import io.a2a.server.events.QueueManager;
import io.a2a.server.tasks.TaskUpdater;
import io.a2a.spec.JSONRPCError;
import io.a2a.spec.Message;
import io.a2a.spec.Part;
import io.a2a.spec.Task;
import io.a2a.spec.TaskNotCancelableError;
import io.a2a.spec.TaskState;
import io.a2a.spec.TaskStatus;
import io.a2a.spec.TaskStatusUpdateEvent;
import io.a2a.spec.TextPart;
import jakarta.enterprise.event.Observes;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class RandomNumberAgentExecutor implements AgentExecutor {

  private static final Logger LOG = LoggerFactory.getLogger(RandomNumberAgentExecutor.class);

  private final ConcurrentHashMap<String, CompletableFuture<RandomNumberSuppliedEvent>>
      pendingFutures = new ConcurrentHashMap<>();

  private final QueueManager queueManager;

  public RandomNumberAgentExecutor(QueueManager queueManager) {
    this.queueManager = queueManager;
  }

  @Override
  public void execute(RequestContext context, EventQueue eventQueue) throws JSONRPCError {
    final TaskUpdater updater = new TaskUpdater(context, eventQueue);

    // mark the task as submitted and start working on it
    if (context.getTask() == null) {
      updater.submit();
      updater.startWork(updater.newAgentMessage(List.of(new TextPart("Starting work")), Map.of("count", 0)));
    }

    final String assignment = extractTextFromMessage(context.getMessage());
    if (assignment.contains("COMPLETE")) {
      updater.startWork(updater.newAgentMessage(List.of(new TextPart("Completing now")), Map.of()));

      // random number between 1 and 100
      int randomNum = 1 + (int) (Math.random() * 100);

      // create the response part
      final TextPart responsePart = new TextPart(String.valueOf(randomNum), null);

      updater.addArtifact(List.of(responsePart), null, null, null);
      updater.complete();
    } else {
        updater.startWork(updater.newAgentMessage(List.of(new TextPart("Still working....")), Map.of()));
    }

    /*
    scheduleCompletion(
        context.getContextId(),
        context.getTaskId(),
        updater.newAgentMessage(List.of(new TextPart("Work completed after 20 secs")), Map.of()));

     */

    // updater.complete();

    /*
    CompletableFuture<RandomNumberSuppliedEvent> future = new CompletableFuture<>();
    pendingFutures.put(context.getTaskId(), future);

    LOG.info("Waiting for random number for task {} (context: {})", context.getTaskId(), context.getContextId());

    try {
      RandomNumberSuppliedEvent event = future.get(10, TimeUnit.MINUTES);
      LOG.info("Received random number: {}", event.randomNumber());

      updater.addArtifact(
          List.of(new TextPart(String.valueOf(event.randomNumber()), null)), null, null, null);
      updater.complete();
    } catch (Exception e) {
      updater.fail(updater.newAgentMessage(List.of(new TextPart(e.getMessage())), Map.of()));
    } finally {
      pendingFutures.remove(context.getTaskId());
    }*/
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

  private void scheduleCompletion(String contextId, String taskId, Message completeMessage) {
    LOG.info("Scheduling completion of task {} after 20 seconds delay", taskId);

    // Schedule completion after 20 seconds
    CompletableFuture.delayedExecutor(20, TimeUnit.SECONDS)
        .execute(
            () -> {
              LOG.info("Completing task {}", taskId);

              try {
                TaskState state = TaskState.COMPLETED;
                TaskStatusUpdateEvent event =
                    new TaskStatusUpdateEvent.Builder()
                        .taskId(taskId)
                        .contextId(contextId)
                        .isFinal(state.isFinal())
                        .status(new TaskStatus(state, completeMessage, null))
                        .build();

                try (final var queue = queueManager.createOrTap(taskId)) {
                  queue.enqueueEvent(event);
                  LOG.info("Task {} completed after delay", taskId);
                }
              } catch (Exception e) {
                LOG.error("Error completing task {}", taskId, e);
              }
            });
  }

  @Override
  public void cancel(RequestContext context, EventQueue eventQueue) throws JSONRPCError {
    final Task task = context.getTask();

    pendingFutures.remove(context.getTaskId());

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

  public void onRandomNumberSupplied(@Observes RandomNumberSuppliedEvent event) {
    EventQueue eventQueue = queueManager.get(event.taskId());

    CompletableFuture<RandomNumberSuppliedEvent> future = pendingFutures.get(event.taskId());
    if (future != null) {
      future.complete(event);
    }
  }
}
