import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Divider,
} from '@mui/material'

function HomePage() {
  const navigate = useNavigate()
  const [taskId, setTaskId] = useState('')

  const handleEnterConversation = () => {
    if (taskId) {
      navigate(`/chat?taskId=${taskId}`)
    }
  }

  const handleStartNewConversation = () => {
    navigate('/chat')
  }

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        A2A Debug Client
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Enter Existing Conversation
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Enter a task ID to load and continue an existing conversation.
        </Typography>
        <TextField
          fullWidth
          label="Task ID"
          value={taskId}
          onChange={(e) => setTaskId(e.target.value)}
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
    </Box>
  )
}

export default HomePage