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
  rawResponse?: ClientEvent
}