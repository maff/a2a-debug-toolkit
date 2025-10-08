# A2A Debug Client

A Spring Boot application with a React frontend for debugging and testing A2A (Agent-to-Agent) communication protocol.

## Prerequisites

- Java 21
- Maven (included via wrapper)
- Node.js and npm
- An A2A agent running at a accessible URL

## Configuration

Set the agent URL in `src/main/resources/application.properties`:

```properties
app.agent-url=http://localhost:11001
```

## Running the Application

### Backend (Spring Boot)

Start the backend server on port 8383:

```bash
./mvnw spring-boot:run
```

### Frontend (React)

In a separate terminal, start the frontend dev server on port 3000:

```bash
cd src/main/frontend
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Technology Stack

- **Backend**: Spring Boot, Java 21, A2A Java SDK (JSON-RPC)
- **Frontend**: React, TypeScript, Material UI, Vite
