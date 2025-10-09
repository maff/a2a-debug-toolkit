import { useQuery } from '@tanstack/react-query'
import { A2AClient } from '@a2a-js/sdk/client'
import { fetchAgentCard } from '../api/a2a'

/**
 * Hook to fetch agent card and create A2A client
 * Uses React Query to cache the result across the entire app
 */
export const useA2AClient = (agentUrl: string | null) => {
  return useQuery({
    queryKey: ['a2aClientWithCard', agentUrl],
    queryFn: async () => {
      if (!agentUrl) return null
      const card = await fetchAgentCard(agentUrl)
      const client = new A2AClient(card)
      return { card, client }
    },
    enabled: !!agentUrl,
    staleTime: Infinity, // Never refetch during session
    gcTime: Infinity, // Keep in cache forever during session
    retry: 1,
  })
}
