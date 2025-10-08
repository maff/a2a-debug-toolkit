import { SendMessageRequest, ClientEvent } from '../types/api'

export const getTask = async (taskId: string): Promise<any> => {
  const response = await fetch(`/api/tasks/${taskId}`, {
    method: 'GET',
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}

export const sendMessage = async (request: SendMessageRequest): Promise<ClientEvent> => {
  const response = await fetch('/api/send-message', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}