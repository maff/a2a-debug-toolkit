package io.camunda.dev.a2a.server;

import io.a2a.spec.TransportProtocol;
import io.a2a.util.Utils;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

/**
 * Agent cards that prefer another transport than the default card at
 * /.well-known/agent-card.json (JSON-RPC). A client reads the card at /cards/rest/agent-card.json
 * or /cards/grpc/agent-card.json to talk HTTP+JSON or gRPC to the same agent.
 */
@Path("/cards/{transport}/agent-card.json")
public class A2aTransportCards {

  @Inject A2aDebugAgentProducer producer;

  @GET
  @Produces(MediaType.APPLICATION_JSON)
  public String card(@PathParam("transport") String transport) throws Exception {
    final TransportProtocol protocol =
        switch (transport) {
          case "jsonrpc" -> TransportProtocol.JSONRPC;
          case "rest" -> TransportProtocol.HTTP_JSON;
          case "grpc" -> TransportProtocol.GRPC;
          default -> throw new NotFoundException();
        };
    return Utils.OBJECT_MAPPER.writeValueAsString(producer.agentCard(protocol));
  }
}
