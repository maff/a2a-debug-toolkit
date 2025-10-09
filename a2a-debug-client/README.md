# A2A Debug Client Frontend

React-based UI for the A2A Debug Client that allows you to chat with connected A2A agents.

## Features

- **Enter existing conversations** by providing context and task IDs
- **Start new conversations** without existing IDs
- **Chat interface** with real-time messaging
- **URL persistence** of conversation state using nuqs
- **JSON response display** for debugging purposes

## Tech Stack

- React 18 with TypeScript
- Material UI for components
- TanStack Query for API state management
- React Router for navigation
- nuqs for URL state persistence
- Vite for build tooling

## Development

### Prerequisites

Make sure the backend Spring Boot application is running on port 8383.

### Install dependencies

```bash
npm install
```

### Start development server

```bash
npm run dev
```

The application will be available at http://localhost:3000

### Build for production

```bash
npm run build
```

### Type checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## Usage

1. **Home Page**: Choose to either enter an existing conversation with context/task IDs or start a new conversation
2. **Chat Page**: Send messages and view responses in JSON format
3. **URL State**: The context and task IDs are automatically persisted in the URL and can be shared

## API Integration

The frontend communicates with the Spring Boot backend via the `/send-message` endpoint, which is proxied through Vite's dev server.