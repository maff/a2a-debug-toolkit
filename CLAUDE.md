# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a Spring Boot application that serves as a debug client for the A2A (Agent-to-Agent) communication protocol. It uses the A2A Java SDK to connect to agents and send messages through a JSON-RPC transport layer.

## Build and Development Commands

### Building the project
```bash
./mvnw clean compile
```

### Running the application
```bash
./mvnw spring-boot:run
```

### Running tests
```bash
./mvnw test
```

### Package the application
```bash
./mvnw clean package
```

### Running with custom configuration
The application uses configuration properties and runs on port 8383 by default. You can override properties:
```bash
./mvnw spring-boot:run -Dspring-boot.run.arguments="--app.agent-url=http://your-agent-url"
```

## Architecture

### Core Components

- **A2aDebugClientApplication**: Main Spring Boot application class with configuration properties enabled
- **A2aClientFactory**: Factory for creating and managing A2A client instances with lazy initialization
- **A2aClientConfiguration**: Spring configuration that provides the A2aClientFactory bean
- **SendMessageController**: REST controller exposing `/send-message` endpoint for sending messages to A2A agents
- **ConnectionConfigProperties**: Configuration properties for agent connection (requires `app.agent-url`)

### A2A Integration
The application integrates with the A2A Java SDK using:
- **Client**: A2A client configured with polling (not streaming) mode
- **JSONRPCTransport**: Transport layer for communication with agents
- **AgentCard**: Retrieved from the configured agent URL to establish connection

### Key Dependencies
- Spring Boot 3.5.6 with Java 21
- A2A Java SDK Client (0.3.0.Beta1)
- A2A JSON-RPC Transport (0.3.0.Beta1)
- Spring Boot Validation

### Configuration
The application requires the `app.agent-url` property to be set, either in `application.properties` or as a command-line argument. This URL is used to retrieve the agent card and establish the A2A connection.