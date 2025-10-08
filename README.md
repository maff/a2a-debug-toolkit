# A2A Debug Client

A Spring Boot application with a React frontend for debugging and testing A2A (Agent-to-Agent) communication protocol.

## Prerequisites

- Java 21
- Maven (included via wrapper)
- An A2A agent running at an accessible URL

## Configuration

Set the agent URL in `src/main/resources/application.properties`:

```properties
app.agent-url=http://localhost:11001
```

## Running the Application

Start the server (builds frontend automatically):

```bash
./mvnw spring-boot:run
```

Open http://localhost:12001 in your browser.

### Frontend Development

For frontend development with hot reload:

```bash
cd src/main/frontend
npm install
npm run dev
```

This starts a dev server on port 3000 with Vite hot module replacement.

## Technology Stack

- **Backend**: Spring Boot, Java 21, A2A Java SDK (JSON-RPC)
- **Frontend**: React, TypeScript, Material UI, Vite
- **Build**: Frontend integrated via frontend-maven-plugin
