package org.acme;

import io.a2a.server.events.QueueManager;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.ws.rs.Produces;

@ApplicationScoped
public class RandomNumberAgentExecutorProducer {

  @Produces
  public RandomNumberAgentExecutor agentExecutor(QueueManager queueManager) {
    return new RandomNumberAgentExecutor(queueManager);
  }
}
