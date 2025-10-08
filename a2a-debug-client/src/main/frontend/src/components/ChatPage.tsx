import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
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
import { Send as SendIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material'
import { sendMessage, getTask } from '../api/client'
import { ChatMessage } from '../types/api'

function ChatPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Get task ID from URL (context ID will be derived from task)
  const taskId = searchParams.get('taskId')
  const [contextId, setContextId] = useState<string | null>(null)

  // Reset messages and context when taskId changes
  useEffect(() => {
    setMessages([])
    setContextId(null)
  }, [taskId])

  // Load task on mount if taskId exists
  const { data: taskData, isLoading: isLoadingTask, error: taskError } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => getTask(taskId!),
    enabled: !!taskId,
    retry: false,
  })

  // Update context ID and display task when loaded
  useEffect(() => {
    if (taskData) {
      // taskData is the Task object directly
      const loadedContextId = taskData.contextId
      if (loadedContextId) {
        setContextId(loadedContextId)
      }

      // Add loaded task as first message
      const taskMessage: ChatMessage = {
        id: 'loaded-task',
        type: 'assistant',
        content: JSON.stringify(taskData, null, 2),
        timestamp: new Date(),
      }

      setMessages([taskMessage])
    }
  }, [taskData])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Update URL with task ID
  const updateUrlParams = (newTaskId: string) => {
    const params = new URLSearchParams()
    params.set('taskId', newTaskId)
    setSearchParams(params, { replace: true })
  }

  const mutation = useMutation({
    mutationFn: sendMessage,
    onSuccess: (data) => {
      // Extract context and task IDs from response if not already set
      const responseContextId = data.task?.contextId || data.contextId
      const responseTaskId = data.task?.id || data.taskId

      if (responseContextId && !contextId) {
        setContextId(responseContextId)
      }

      if (responseTaskId && !taskId) {
        updateUrlParams(responseTaskId)
      }

      // Add assistant response to chat
      const assistantMessage: ChatMessage = {
        id: Date.now().toString() + '-assistant',
        type: 'assistant',
        content: JSON.stringify(data, null, 2),
        timestamp: new Date(),
        rawResponse: data,
      }

      setMessages(prev => [...prev, assistantMessage])
    },
    onError: (error) => {
      console.error('Error sending message:', error)
    },
  })

  const handleSendMessage = () => {
    if (!message.trim()) return

    // Add user message to chat
    const userMessage: ChatMessage = {
      id: Date.now().toString() + '-user',
      type: 'user',
      content: message,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])

    // Send message to API
    mutation.mutate({
      contextId: contextId ?? undefined,
      taskId: taskId ?? undefined,
      message: message.trim(),
    })

    setMessage('')
    inputRef.current?.focus()
  }

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header with conversation info */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <IconButton onClick={() => navigate('/')} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6">
            Chat Interface
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          {isLoadingTask && <CircularProgress size={20} />}
          {taskId && !taskError && (
            <Chip
              label={`Task: ${taskId}`}
              variant="outlined"
              size="small"
            />
          )}
          {contextId && (
            <Chip
              label={`Context: ${contextId}`}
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
        {taskError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Failed to load task: {taskError instanceof Error ? taskError.message : 'Unknown error'}
          </Alert>
        )}
      </Paper>

      {/* Chat messages */}
      {!taskError && (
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
                    {msg.timestamp.toLocaleTimeString()}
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
      {!taskError && (
        <Paper sx={{ p: 2 }}>
        {mutation.error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Error: {mutation.error.message}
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
            disabled={mutation.isPending || isLoadingTask || !!taskError}
            inputRef={inputRef}
          />
          <Button
            variant="contained"
            onClick={handleSendMessage}
            disabled={!message.trim() || mutation.isPending || isLoadingTask || !!taskError}
            sx={{ minWidth: 'auto', px: 2 }}
          >
            {mutation.isPending ? (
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