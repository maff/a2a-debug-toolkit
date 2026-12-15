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

  @Inject
  @ConfigProperty(name = "a2a.public-url")
  java.util.Optional<String> publicUrl;

  // The URL that gRPC clients connect to (env A2A_GRPC_PUBLIC_URL). Default: the public URL.
  @Inject
  @ConfigProperty(name = "a2a.grpc-public-url")
  java.util.Optional<String> grpcPublicUrl;

  @Produces
  @PublicAgentCard
  public AgentCard agentCard() {
    return agentCard(TransportProtocol.JSONRPC);
  }

  // The base URL that clients send messages to (env A2A_PUBLIC_URL). Default:
  // http://localhost:<port>.
  String publicUrl() {
    return publicUrl.orElse("http://localhost:" + httpPort);
  }

  // One card per transport: the client picks the card's preferred transport. JSON-RPC and HTTP+JSON
  // take the base URL; gRPC takes host:port, with port 443 for an https URL.
  AgentCard agentCard(TransportProtocol transport) {
    final String url =
        switch (transport) {
          case GRPC -> {
            final var uri = java.net.URI.create(grpcPublicUrl.orElse(publicUrl()));
            final int port =
                uri.getPort() != -1 ? uri.getPort() : "https".equals(uri.getScheme()) ? 443 : 80;
            yield uri.getHost() + ":" + port;
          }
          default -> publicUrl();
        };
    final List<AgentInterface> agentInterfaces = new ArrayList<>();
    agentInterfaces.add(new AgentInterface(transport.asString(), url));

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
