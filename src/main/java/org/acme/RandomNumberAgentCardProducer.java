package org.acme;

import io.a2a.server.PublicAgentCard;
import io.a2a.spec.AgentCapabilities;
import io.a2a.spec.AgentCard;
import io.a2a.spec.AgentInterface;
import io.a2a.spec.AgentSkill;
import io.a2a.spec.TransportProtocol;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.inject.Produces;
import jakarta.inject.Inject;
import java.util.List;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class RandomNumberAgentCardProducer {

  @Inject
  @ConfigProperty(name = "quarkus.http.port")
  int httpPort;

  @Produces
  @PublicAgentCard
  public AgentCard agentCard() {
    return new AgentCard.Builder()
        .name("Random number agent")
        .description("Creates random numbers")
        .preferredTransport(TransportProtocol.JSONRPC.asString())
        .url("http://localhost:" + httpPort)
        .version("1.0.0")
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
                    .id("random_number")
                    .name("Random number generator")
                    .description("Generates a random number")
                    .tags(List.of("random", "number"))
                    .examples(List.of("Give me a random number between 1 and 100"))
                    .build()))
        .additionalInterfaces(
            List.of(
                new AgentInterface(
                    TransportProtocol.JSONRPC.asString(), "http://localhost:" + httpPort)
                /*new AgentInterface(
                TransportProtocol.HTTP_JSON.asString(), "http://localhost:" + httpPort)*/ ))
        .protocolVersion("0.3.0")
        .build();
  }
}
