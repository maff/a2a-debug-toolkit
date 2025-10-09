import { A2AClient } from '@a2a-js/sdk/client'
import { AgentCard } from '@a2a-js/sdk'

/**
 * Fetch agent card from the given URL
 */
export const fetchAgentCard = async (agentCardUrl: string): Promise<AgentCard> => {
  const response = await fetch(agentCardUrl)

  if (!response.ok) {
    throw new Error(`Failed to fetch agent card: ${response.status} ${response.statusText}`)
  }

  const agentCard = await response.json()
  return agentCard as AgentCard
}

/**
 * Create an A2A client instance from an agent card URL
 */
export const createA2AClient = async (agentCardUrl: string): Promise<A2AClient> => {
  const client = await A2AClient.fromCardUrl(agentCardUrl)
  return client
}
