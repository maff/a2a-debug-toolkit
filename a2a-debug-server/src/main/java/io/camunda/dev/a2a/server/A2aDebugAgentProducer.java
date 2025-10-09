package io.camunda.dev.a2a.server;

import io.a2a.server.PublicAgentCard;
import io.a2a.spec.AgentCapabilities;
import io.a2a.spec.AgentCard;
import io.a2a.spec.AgentInterface;
import io.a2a.spec.AgentSkill;
import io.a2a.spec.TransportProtocol;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.inject.Produces;
import jakarta.inject.Inject;
import java.util.ArrayList;
import java.util.List;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class A2aDebugAgentProducer {

  @Inject
  @ConfigProperty(name = "quarkus.http.port")
  int httpPort;

  @Produces
  @PublicAgentCard
  public AgentCard agentCard() {
    final List<AgentInterface> agentInterfaces = new ArrayList<>();
    agentInterfaces.add(
        new AgentInterface(TransportProtocol.JSONRPC.asString(), "http://localhost:" + httpPort));

    /*agentInterfaces.add(
        new AgentInterface(TransportProtocol.HTTP_JSON.asString(), "http://localhost:" + httpPort));*/

    return new AgentCard.Builder()
        .name("A2A Debug Agent")
        .description("Helps debugging A2A client integrations")
        .preferredTransport(agentInterfaces.getFirst().transport())
        .url(agentInterfaces.getFirst().url())
        .version("1.0.0")
        .protocolVersion("0.3.0")
        .documentationUrl("http://example.com/docs")
        .capabilities(
            new AgentCapabilities.Builder()
                .streaming(false)
                .pushNotifications(false)
                .stateTransitionHistory(false)
                .build())
        .defaultInputModes(List.of("text"))
        .defaultOutputModes(List.of("text"))
        .skills(
            List.of(
                new AgentSkill.Builder()
                    .id("respond_to_message")
                    .name("Respond to message")
                    .description(
                        "Send any message and the agent will respond. Include COMPLETE in the message to complete the task.")
                    .tags(List.of("message", "complete"))
                    .examples(List.of("Yo!", "Hello there", "Please COMPLETE the task"))
                    .build()))
        .additionalInterfaces(agentInterfaces)
        .build();
  }

  @Produces
  public A2aDebugAgentExecutor agentExecutor() {
    return new A2aDebugAgentExecutor();
  }
}
