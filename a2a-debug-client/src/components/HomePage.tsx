import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Divider,
  CircularProgress,
  Alert,
  Collapse,
} from '@mui/material'
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material'
import { useA2AClient } from '../hooks/useA2AClient'

function HomePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [agentUrlInput, setAgentUrlInput] = useState('')
  const [taskId, setTaskId] = useState('')
  const [showAgentCard, setShowAgentCard] = useState(false)

  // Get agent URL from search params
  const agentUrl = searchParams.get('agent')

  // Fetch agent card using shared hook
  const { data: clientData, isLoading, error: fetchError } = useA2AClient(agentUrl)
  const agentCard = clientData?.card
  const error = fetchError ? (fetchError instanceof Error ? fetchError.message : 'Failed to load agent card') : null

  // Initialize input with URL param on mount, or default to localhost
  useEffect(() => {
    if (agentUrl) {
      setAgentUrlInput(agentUrl)
    } else if (!agentUrlInput) {
      setAgentUrlInput('http://localhost:11001/.well-known/agent-card.json')
    }
  }, [agentUrl])

  const handleAgentUrlSubmit = () => {
    if (agentUrlInput) {
      // Update URL with agent parameter
      const params = new URLSearchParams()
      params.set('agent', agentUrlInput)
      setSearchParams(params)
    }
  }

  const handleEnterConversation = () => {
    if (taskId && agentUrl) {
      navigate(`/chat?agent=${encodeURIComponent(agentUrl)}&task=${taskId}`)
    }
  }

  const handleStartNewConversation = () => {
    if (agentUrl) {
      navigate(`/chat?agent=${encodeURIComponent(agentUrl)}`)
    }
  }

  const handleAgentUrlKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleAgentUrlSubmit()
    }
  }

  const handleTaskIdKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleEnterConversation()
    }
  }

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        A2A Debug Client
      </Typography>

      {/* Agent URL Input */}
      {!agentCard && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Enter Agent Card URL
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Provide the full URL to the agent card endpoint.
          </Typography>
          <TextField
            fullWidth
            label="Agent Card URL"
            value={agentUrlInput}
            onChange={(e) => setAgentUrlInput(e.target.value)}
            onKeyPress={handleAgentUrlKeyPress}
            margin="normal"
            disabled={isLoading}
            placeholder="http://localhost:8080/agent-card"
          />
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
          <Button
            variant="contained"
            onClick={handleAgentUrlSubmit}
            disabled={!agentUrlInput || isLoading}
            sx={{ mt: 2 }}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Load Agent Card'}
          </Button>
        </Paper>
      )}

      {/* Agent Card Display and Actions */}
      {agentCard && (
        <>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  {agentCard.name || 'Agent'}
                </Typography>
                {agentCard.description && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {agentCard.description}
                  </Typography>
                )}
              </Box>
              <Button
                size="small"
                variant="text"
                onClick={() => {
                  setAgentUrlInput('')
                  setSearchParams({})
                }}
              >
                Change Agent
              </Button>
            </Box>

            {/* Collapsible Agent Card JSON */}
            <Box sx={{ mt: 2 }}>
              <Button
                size="small"
                onClick={() => setShowAgentCard(!showAgentCard)}
                endIcon={<ExpandMoreIcon sx={{ transform: showAgentCard ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />}
              >
                {showAgentCard ? 'Hide' : 'Show'} Agent Card
              </Button>
              <Collapse in={showAgentCard}>
                <Box
                  component="pre"
                  sx={{
                    mt: 2,
                    p: 2,
                    bgcolor: 'grey.100',
                    borderRadius: 1,
                    overflow: 'auto',
                    fontSize: '0.875rem',
                    fontFamily: 'monospace',
                  }}
                >
                  {JSON.stringify(agentCard, null, 2)}
                </Box>
              </Collapse>
            </Box>
          </Paper>

          {/* Task Options */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Resume Existing Task
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Enter a task ID to resume an existing conversation.
            </Typography>
            <TextField
              fullWidth
              label="Task ID"
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              onKeyPress={handleTaskIdKeyPress}
              margin="normal"
            />
            <Button
              variant="contained"
              onClick={handleEnterConversation}
              disabled={!taskId}
              sx={{ mt: 2 }}
            >
              Load Task
            </Button>
          </Paper>

          <Divider sx={{ my: 3 }}>
            <Typography variant="body2" color="text.secondary">
              OR
            </Typography>
          </Divider>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Start New Conversation
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Start a new conversation. Task ID will be created after the first message.
            </Typography>
            <Button
              variant="outlined"
              onClick={handleStartNewConversation}
            >
              Start New Conversation
            </Button>
          </Paper>
        </>
      )}
    </Box>
  )
}

export default HomePage