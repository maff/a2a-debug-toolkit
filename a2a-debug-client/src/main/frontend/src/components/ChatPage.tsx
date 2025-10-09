import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  List,
  ListItem,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
} from '@mui/material'
import { Send as SendIcon, ArrowBack as ArrowBackIcon, ContentCopy as ContentCopyIcon } from '@mui/icons-material'
import { ChatMessage } from '../types/api'
import { useA2AClient } from '../hooks/useA2AClient'

// Helper to generate message IDs
const generateMessageId = () => `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

// Helper to format timestamps to 24h format with leading zeros
const formatTimestamp = (date: Date) => {
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const seconds = date.getSeconds().toString().padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

function ChatPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Get agent URL and task ID from URL params
  const agentUrl = searchParams.get('agent')
  const taskId = searchParams.get('task')

  // Track contextId from loaded task or responses
  const [contextId, setContextId] = useState<string | null>(null)

  // Redirect to home if no agent URL
  useEffect(() => {
    if (!agentUrl) {
      navigate('/')
    }
  }, [agentUrl, navigate])

  // Fetch agent card and create client using shared hook
  const { data: clientData } = useA2AClient(agentUrl)

  const agentCard = clientData?.card
  const a2aClient = clientData?.client

  // Load existing task if taskId is provided
  const { data: loadedTask, isLoading: isLoadingTask, error: taskLoadError } = useQuery({
    queryKey: ['task', taskId],
    queryFn: async () => {
      if (!a2aClient || !taskId) return null
      const response = await a2aClient.getTask({ id: taskId })
      if ('error' in response) {
        throw new Error(response.error.message)
      }
      return response.result
    },
    enabled: !!a2aClient && !!taskId,
    retry: false,
  })

  // Display loaded task as first message and extract context ID
  useEffect(() => {
    if (loadedTask) {
      // Extract context ID from loaded task
      if (loadedTask.contextId) {
        setContextId(loadedTask.contextId)
      }

      // Use timestamp from task status
      const taskTimestamp = loadedTask.status?.timestamp
        ? new Date(loadedTask.status.timestamp)
        : new Date()

      const taskMessage: ChatMessage = {
        id: 'loaded-task',
        type: 'assistant',
        content: JSON.stringify(loadedTask, null, 2),
        timestamp: taskTimestamp,
        rawResponse: loadedTask,
      }

      // Only set if we don't already have messages (this is initial load, not URL update)
      setMessages(prev => {
        // If we already have messages, don't replace them
        if (prev.length > 0) {
          return prev
        }
        return [taskMessage]
      })
    }
  }, [loadedTask])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Update URL with task ID
  const updateUrlParams = (newTaskId: string) => {
    const params = new URLSearchParams()
    params.set('agent', agentUrl!)
    params.set('task', newTaskId)
    setSearchParams(params, { replace: true })
  }

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      if (!a2aClient) throw new Error('Client not initialized')

      const response = await a2aClient.sendMessage({
        message: {
          messageId: generateMessageId(),
          role: 'user',
          parts: [{ kind: 'text', text: messageText }],
          kind: 'message',
          ...(contextId && { contextId }),
          ...(taskId && { taskId }),
        },
      })

      if ('error' in response) {
        throw new Error(response.error.message)
      }

      return response.result
    },
    onSuccess: (result) => {
      // Extract and update context ID and task ID from response
      if (result && 'contextId' in result && result.contextId) {
        setContextId(result.contextId)
      }

      // Update task ID in URL if this is a new conversation and we got a Task response
      if (!taskId && result && 'id' in result && result.id) {
        updateUrlParams(result.id)
      }

      // Use timestamp from task status if available
      const responseTimestamp = result && 'status' in result && result.status?.timestamp
        ? new Date(result.status.timestamp)
        : new Date()

      // Add assistant response to chat
      const assistantMessage: ChatMessage = {
        id: Date.now().toString() + '-assistant',
        type: 'assistant',
        content: JSON.stringify(result, null, 2),
        timestamp: responseTimestamp,
        rawResponse: result,
      }

      setMessages(prev => [...prev, assistantMessage])
    },
  })

  const handleSendMessage = () => {
    if (!message.trim() || !a2aClient) return

    // Add user message to chat
    const userMessage: ChatMessage = {
      id: Date.now().toString() + '-user',
      type: 'user',
      content: message,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    const messageToSend = message
    setMessage('')

    sendMessageMutation.mutate(messageToSend)
    inputRef.current?.focus()
  }

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage()
    }
  }

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header with conversation info */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <IconButton onClick={() => navigate(`/?agent=${encodeURIComponent(agentUrl || '')}`)} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6">
            {agentCard?.name || 'Chat Interface'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          {isLoadingTask && <CircularProgress size={20} />}
          {taskId && (
            <Chip
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <span>Task: {taskId}</span>
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleCopyToClipboard(taskId)
                    }}
                    title="Copy task ID"
                    sx={{ p: 0, ml: 0.5, '&:hover': { color: 'primary.main' } }}
                  >
                    <ContentCopyIcon sx={{ fontSize: '0.875rem' }} />
                  </IconButton>
                </Box>
              }
              variant="outlined"
              size="small"
            />
          )}
          {contextId && (
            <Chip
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <span>Context: {contextId}</span>
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleCopyToClipboard(contextId)
                    }}
                    title="Copy context ID"
                    sx={{ p: 0, ml: 0.5, '&:hover': { color: 'primary.main' } }}
                  >
                    <ContentCopyIcon sx={{ fontSize: '0.875rem' }} />
                  </IconButton>
                </Box>
              }
              variant="outlined"
              size="small"
            />
          )}
          {!taskId && !isLoadingTask && (
            <Typography variant="body2" color="text.secondary">
              New conversation (task ID will be set after first message)
            </Typography>
          )}
        </Box>
        {taskLoadError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Failed to load task: {taskLoadError instanceof Error ? taskLoadError.message : 'Unknown error'}
          </Alert>
        )}
      </Paper>

      {/* Chat messages */}
      {!taskLoadError && (
        <Paper sx={{ flex: 1, overflow: 'auto', mb: 2 }}>
          <List sx={{ p: 0 }}>
            {messages.length === 0 && (
              <ListItem>
                <Typography variant="body2" color="text.secondary">
                  No messages yet. Start the conversation by sending a message below.
                </Typography>
              </ListItem>
            )}
            {messages.map((msg) => (
              <ListItem
                key={msg.id}
                sx={{
                  borderBottom: '1px solid #eee',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  py: 2,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, width: '100%' }}>
                  <Chip
                    label={msg.type === 'user' ? 'You' : 'Assistant'}
                    color={msg.type === 'user' ? 'primary' : 'secondary'}
                    size="small"
                    sx={{ mr: 2 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {formatTimestamp(msg.timestamp)}
                  </Typography>
                </Box>
                <Box
                  component="pre"
                  sx={{
                    fontFamily: msg.type === 'assistant' ? 'monospace' : 'inherit',
                    fontSize: msg.type === 'assistant' ? '0.875rem' : 'inherit',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    width: '100%',
                    m: 0,
                  }}
                >
                  {msg.content}
                </Box>
              </ListItem>
            ))}
            <div ref={messagesEndRef} />
          </List>
        </Paper>
      )}

      {/* Message input */}
      {!taskLoadError && (
        <Paper sx={{ p: 2 }}>
        {sendMessageMutation.error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Error: {sendMessageMutation.error.message}
          </Alert>
        )}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={sendMessageMutation.isPending || isLoadingTask || !a2aClient}
            inputRef={inputRef}
          />
          <Button
            variant="contained"
            onClick={handleSendMessage}
            disabled={!message.trim() || sendMessageMutation.isPending || isLoadingTask || !a2aClient}
            sx={{ minWidth: 'auto', px: 2 }}
          >
            {sendMessageMutation.isPending ? (
              <CircularProgress size={24} />
            ) : (
              <SendIcon />
            )}
          </Button>
        </Box>
        </Paper>
      )}
    </Box>
  )
}

export default ChatPage