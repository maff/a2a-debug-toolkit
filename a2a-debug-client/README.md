# A2A Debug Client

A pure frontend React application for debugging and testing A2A (Agent-to-Agent) communication protocol. The client connects directly to A2A agents from the browser using the @a2a-js/sdk.

## Features

- **Direct browser-to-agent communication** using @a2a-js/sdk (no backend required)
- **Agent card fetching** from any A2A-compliant agent URL
- **Start new conversations** or **resume existing tasks** via URL parameters
- **Real-time chat interface** with message history
- **JSON response inspection** for debugging
- **URL-based state management** - share conversations via URL
- **Task and Context ID tracking** with copy-to-clipboard functionality
- **24-hour timestamp formatting** for all messages

## Tech Stack

- React 18 with TypeScript
- @a2a-js/sdk for A2A protocol communication
- Material UI for components
- TanStack Query (React Query) for API state management and caching
- React Router for navigation
- Vite for build tooling and hot module replacement

## Development

### Prerequisites

- Node.js 18+ and npm
- An A2A-compliant agent running and accessible (e.g., a2a-debug-server)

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

### Starting a New Conversation

1. Open the application at http://localhost:3000
2. Enter the agent card URL (e.g., `http://localhost:11001/.well-known/agent-card.json`)
3. Click "Fetch Agent Card"
4. View the agent details and click "Start New Conversation"
5. Send messages and interact with the agent

### Resuming an Existing Conversation

1. Enter the agent card URL and task ID on the home page
2. Or use a direct URL: `http://localhost:3000/chat?agent=<agent-url>&task=<task-id>`
3. The previous conversation state will be loaded automatically

### URL Parameters

- `agent` - The agent card URL (required for chat page)
- `task` - The task ID (optional, for resuming conversations)

## Architecture

### Key Components

- **HomePage** (`src/components/HomePage.tsx`): Agent card input, fetching, and display
- **ChatPage** (`src/components/ChatPage.tsx`): Main chat interface with message list and input
- **useA2AClient** (`src/hooks/useA2AClient.ts`): Shared React Query hook for agent card fetching and client initialization

### A2A Integration

The application uses the `@a2a-js/sdk` package to:
- Fetch agent cards from provided URLs
- Create A2A client instances
- Send messages with proper context and task tracking
- Retrieve task history

The client uses React Query with infinite cache times to ensure agent cards are only fetched once per session, improving performance and reducing network requests.

### State Management

- **URL State**: Agent URL and task ID stored in URL query parameters
- **React Query**: Agent card caching and API state management
- **Local State**: Messages, input text, and context ID managed with React hooks

## API Integration

The frontend communicates directly with A2A agents using the @a2a-js/sdk:

- `fetchAgentCard(url)` - Fetches agent card from provided URL
- `A2AClient(card)` - Creates client instance from agent card
- `client.sendMessage(...)` - Sends messages with context/task tracking
- `client.getTask({ id })` - Retrieves task by ID

No backend proxy is required - all communication happens directly from the browser.
