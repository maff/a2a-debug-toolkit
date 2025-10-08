# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a Spring Boot application with a React frontend that serves as a debug client for the A2A (Agent-to-Agent) communication protocol. It uses the A2A Java SDK to connect to agents and send messages through a JSON-RPC transport layer.

## Build and Development Commands

### Running the Application
```bash
# Run with integrated frontend (port 12001)
./mvnw spring-boot:run
```

The frontend is automatically built during the Maven compile phase and served from Spring Boot on port 12001.

### Backend Commands
```bash
# Build
./mvnw clean compile

# Run tests
./mvnw test

# Package
./mvnw clean package
```

### Frontend Development
For frontend development with hot reload:
```bash
cd src/main/frontend

# Install dependencies
npm install

# Run dev server (port 3000)
npm run dev
```

This starts a Vite dev server with hot module replacement. The dev server proxies API requests to the backend on port 12001.

## Architecture

### Backend Components

- **A2aDebugClientApplication**: Main Spring Boot application class
- **A2aClientFactory**: Factory for creating and managing A2A client instances with lazy initialization
- **A2aClientConfiguration**: Spring configuration that provides the A2aClientFactory bean
- **A2aController**: REST controller with endpoints:
  - `GET /tasks/{taskId}` - Retrieve a task by ID
  - `POST /send-message` - Send a message to an A2A agent
- **SpaController**: Forwards `/` and `/chat` routes to `index.html` for client-side routing
- **ConnectionConfigProperties**: Configuration properties for agent connection (requires `app.agent-url`)

### Frontend Components

- **HomePage**: Landing page for starting new conversations or loading existing tasks
- **ChatPage**: Main chat interface with message list and input
- **api/client.ts**: API client for backend communication
- Uses React Router for navigation with URL-based task IDs
- Built with Vite and integrated via frontend-maven-plugin
- Static assets served from `target/classes/static` by Spring Boot

### A2A Integration
- **Client**: A2A client configured with polling (not streaming) mode
- **JSONRPCTransport**: Transport layer for communication with agents
- **AgentCard**: Retrieved from the configured agent URL to establish connection

### Configuration
The application requires the `app.agent-url` property to be set in `application.properties` or as a command-line argument. This URL is used to retrieve the agent card and establish the A2A connection.