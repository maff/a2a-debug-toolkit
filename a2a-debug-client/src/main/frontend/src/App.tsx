import { Routes, Route } from 'react-router-dom'
import { Container, AppBar, Toolbar, Typography } from '@mui/material'
import ChatPage from './components/ChatPage'
import HomePage from './components/HomePage'

function App() {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            A2A Debug Client
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/chat" element={<ChatPage />} />
        </Routes>
      </Container>
    </>
  )
}

export default App