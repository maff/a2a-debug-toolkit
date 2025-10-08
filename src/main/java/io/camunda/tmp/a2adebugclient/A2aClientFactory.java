package io.camunda.tmp.a2adebugclient;

import io.a2a.A2A;
import io.a2a.client.Client;
import io.a2a.client.config.ClientConfig;
import io.a2a.client.transport.jsonrpc.JSONRPCTransport;
import io.a2a.client.transport.jsonrpc.JSONRPCTransportConfig;
import io.a2a.spec.A2AClientError;
import io.a2a.spec.A2AClientException;
import io.a2a.spec.AgentCard;

public class A2aClientFactory {
    private final String agentUrl;
    private AgentCard agentCard = null;
    private Client client = null;

    public A2aClientFactory(String agentUrl) {
        this.agentUrl = agentUrl;
    }

    public synchronized Client getClient() throws A2AClientException, A2AClientError {
        if (client == null) {
            this.client = Client.builder(getAgentCard())
                .clientConfig(new ClientConfig.Builder().setStreaming(false).setPolling(true).build())
                .withTransport(JSONRPCTransport.class, new JSONRPCTransportConfig())
                .build();
        }

        return client;
    }

    public synchronized AgentCard getAgentCard() throws A2AClientError {
        if (agentCard == null) {
            agentCard = A2A.getAgentCard(agentUrl);
        }

        return agentCard;
    }
}
