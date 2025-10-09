export interface SendMessageRequest {
  contextId?: string
  taskId?: string
  message: string
}

export interface ClientEvent {
  type: string
  [key: string]: any
}

export interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
  rawResponse?: any
}

// Agent Card types from A2A protocol
export interface AgentCard {
  name: string
  description?: string
  url: string
  version?: string
  capabilities?: string[]
  authentication?: {
    type: string
    [key: string]: any
  }
  [key: string]: any
}