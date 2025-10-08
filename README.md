# A2A Debug Client

A Spring Boot application with a React frontend for debugging and testing A2A (Agent-to-Agent) communication protocol. This tool allows you to interact with A2A agents through a user-friendly web interface.

## Features

- **RESTful API** for task retrieval and message sending
- **React frontend** with Material UI for intuitive interaction
- **Real-time messaging** with A2A agents using JSON-RPC transport
- **Task management** with URL-based navigation
- **Error handling** with 404 responses for invalid tasks
- **Auto-scroll** and **persistent focus** for better UX

## Prerequisites

- Java 21
- Maven (included via wrapper)
- Node.js and npm (for frontend development)
- An A2A agent running and accessible via URL

## Configuration

Set the agent URL in `src/main/resources/application.properties`:

```properties
app.agent-url=http://localhost:11001
```

Or override it when running:

```bash
./mvnw spring-boot:run -Dspring-boot.run.arguments="--app.agent-url=http://your-agent-url"
```

## Running the Application

### Backend (Spring Boot)

Start the backend server on port 8383:

```bash
./mvnw spring-boot:run
```

### Frontend (React + Vite)

In a separate terminal, start the frontend dev server on port 3000:

```bash
cd src/main/frontend
npm install
npm run dev
```

The frontend will proxy API requests to the backend automatically.

## Accessing the Application

Open your browser and navigate to:

```
http://localhost:3000
```

## API Endpoints

- `GET /tasks/{taskId}` - Retrieve a task by ID
- `POST /send-message` - Send a message to an A2A agent

## Project Structure

```
├── src/main/java/           # Spring Boot backend
│   └── io/camunda/tmp/a2adebugclient/
│       ├── A2aController.java          # REST endpoints
│       ├── A2aClientFactory.java       # A2A client factory
│       └── A2aClientConfiguration.java # Spring configuration
├── src/main/frontend/       # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── api/             # API client
│   │   └── types/           # TypeScript types
│   └── vite.config.ts       # Vite configuration
└── src/main/resources/
    └── application.properties
```

## Development

### Backend Build

```bash
./mvnw clean compile
```

### Backend Tests

```bash
./mvnw test
```

### Package

```bash
./mvnw clean package
```

## Technology Stack

- **Backend**: Spring Boot 3.5.6, Java 21, A2A Java SDK
- **Frontend**: React, TypeScript, Material UI, TanStack Query, Vite
- **Transport**: JSON-RPC for A2A communication
