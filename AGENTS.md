# a2a-debug-toolkit

This is a monorepo containing two components for debugging and testing the A2A (Agent-to-Agent) communication protocol:

1. **a2a-debug-server**: A Quarkus-based A2A server implementation
2. **a2a-debug-client**: A pure frontend React application for interacting with A2A agents

## A2A Protocol

The A2A protocol specification can be found at https://a2a-protocol.org/latest/specification/

The used client/server libraries are:

- Client SDK: https://github.com/a2aproject/a2a-js
- Server SDK: https://github.com/a2aproject/a2a-java

## Project Structure

```
a2a-debug-toolkit/
├── a2a-debug-server/     # Quarkus-based A2A server
│   ├── src/
│   ├── pom.xml
│   └── README.md
└── a2a-debug-client/     # React frontend client
    ├── src/
    ├── package.json
    └── README.md
```

## Running the Components

### a2a-debug-server (Quarkus)

```bash
cd a2a-debug-server
./mvnw quarkus:dev
```

- Runs on port 11001
- Dev UI available at http://localhost:11001/q/dev/
- Agent card available at http://localhost:11001/.well-known/agent-card.json

### a2a-debug-client (React Frontend)

```bash
cd a2a-debug-client
npm install
npm run dev
```

- Runs on port 3000
- Uses Vite for hot module replacement
- No backend required - communicates directly with A2A agents

## a2a-debug-server Architecture

### Technology Stack
- Quarkus (Supersonic Subatomic Java Framework)
- Java
- A2A protocol implementation
- REST endpoints

### Key Commands
```bash
# Development mode with live reload
./mvnw quarkus:dev

# Build
./mvnw clean package

# Run tests
./mvnw test

# Create native executable
./mvnw package -Dnative
```

## a2a-debug-client Architecture

### Technology Stack
- React 18 with TypeScript
- @a2a-js/sdk for A2A protocol communication
- Material UI for components
- TanStack Query (React Query) for API state management
- React Router for navigation
- Vite for build tooling

### Key Components

#### Frontend Structure
- **src/components/HomePage.tsx**: Agent card input, fetching, and display with collapsible JSON view
- **src/components/ChatPage.tsx**: Main chat interface with message list, input, and predefined actions
- **src/hooks/useA2AClient.ts**: Shared React Query hook for agent card fetching and client caching
- **src/api/a2a.ts**: A2A client creation and agent card fetching utilities
- **src/types/api.ts**: TypeScript type definitions

#### A2A Integration
The application uses `@a2a-js/sdk` (version 0.3.3) for direct browser-to-agent communication:

- **Agent Card Fetching**: Fetches agent cards via standard fetch API
- **Client Creation**: Uses `new A2AClient(card)` to avoid duplicate fetches
- **Message Sending**: Sends messages with context and task tracking
- **Task Loading**: Retrieves previous task state via `client.getTask({ id })`

#### State Management
- **URL State**: Agent URL and task ID stored in URL query parameters using React Router's `useSearchParams`
- **React Query Caching**: Agent cards cached with `staleTime: Infinity` and `gcTime: Infinity` to ensure single fetch per session
- **Local State**: Messages, input text, and context ID managed with React hooks

#### Key Features
- Start new conversations or resume existing tasks via URL parameters
- Task and Context ID display with copy-to-clipboard functionality
- 24-hour timestamp formatting (HH:MM:SS with leading zeros)
- Real-time message display with JSON response inspection
- Automatic URL updates when task IDs are assigned

### Development Commands

```bash
# Install dependencies
npm install

# Start dev server (port 3000)
npm run dev

# Type checking
npm run type-check

# Linting
npm run lint

# Build for production
npm run build
```

### Important Implementation Details

1. **Agent Card Caching**: The `useA2AClient` hook ensures agent cards are fetched only once per session by using React Query with infinite cache times. This prevents the bug where cards were fetched multiple times on navigation.

2. **Client Construction**: Always use `new A2AClient(card)` instead of `A2AClient.fromCardUrl()` to avoid duplicate fetching, as the SDK's `fromCardUrl` method fetches the card again.

3. **Message Persistence**: The loaded task effect checks if messages already exist before replacing them to prevent the first message from disappearing when the URL updates.

4. **Timestamps**: User messages use `new Date()` for current timestamp, while assistant messages extract timestamps from `task.status.timestamp` when available.

5. **Session Continuation**: Messages include both `contextId` and `taskId` directly in the message object (not wrapped in a `task` object) for proper session continuation.

## Development Workflow

### Working on the Server
1. Navigate to `a2a-debug-server/`
2. Use `./mvnw quarkus:dev` for hot reload development
3. Access Dev UI at http://localhost:11001/q/dev/

### Working on the Client
1. Navigate to `a2a-debug-client/`
2. Use `npm run dev` for hot module replacement
3. Ensure a2a-debug-server (or another A2A agent) is running for testing
4. Use type checking (`npm run type-check`) before committing

### Testing the Integration
1. Start a2a-debug-server on port 11001
2. Start a2a-debug-client on port 3000
3. Enter agent URL: `http://localhost:11001/.well-known/agent-card.json`
4. Test both new conversations and task resumption

## Common Tasks

### Adding New Features to the Client
- Follow the existing component structure in `src/components/`
- Use TypeScript for type safety
- Leverage React Query for API state management
- Update types in `src/types/api.ts` as needed
- Maintain URL state synchronization for shareable links

### Debugging A2A Communication
- Check browser Network tab for agent card fetches
- Inspect JSON responses in the chat interface
- Use React Query DevTools (if enabled) to inspect cache state
- Check console for any SDK errors

## Best Practices

1. **Type Safety**: Always use TypeScript types from `@a2a-js/sdk` instead of custom types when available
2. **Caching**: Use React Query for any API calls to avoid unnecessary refetches
3. **URL State**: Keep agent URL and task ID in URL parameters for shareability
4. **Error Handling**: Display user-friendly error messages using Material UI Alerts
5. **Performance**: Use React Query's caching to minimize network requests
6. **Testing**: Test with the a2a-debug-server for local development

## Troubleshooting

### Agent card fetched multiple times
- Ensure `useA2AClient` hook is being used consistently
- Check that `staleTime` and `gcTime` are set to `Infinity`
- Verify `new A2AClient(card)` is used instead of `fromCardUrl()`

### First message disappearing
- Check that the loaded task effect doesn't replace existing messages
- Verify message state updates are using functional state updates (`prev => ...`)

### Session continuation not working
- Ensure `contextId` and `taskId` are included in the message object
- Verify context ID is extracted from both loaded tasks and responses
- Check that context ID state is properly maintained across messages
