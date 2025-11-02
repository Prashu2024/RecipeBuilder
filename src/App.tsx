import React from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { AppBar, Toolbar, Typography, Container, Button, Box } from '@mui/material'
import RecipeList from './pages/RecipeList'
import RecipeForm from './pages/RecipeForm'
import CookPage from './pages/CookPage'
import MiniPlayer from './components/MiniPlayer'
import SessionTicker from './components/SessionTicker'

export default function App() {
  const loc = useLocation()
  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          background: "linear-gradient(90deg, #1565c0, #1e88e5)",
          boxShadow: "0 3px 10px rgba(0,0,0,0.15)",
        }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1, fontWeight: 600 }}>
            🍳  Recipe Builder
          </Typography>
          <Button color="inherit" component={Link} to="/recipes">
            Recipes
          </Button>
          <Button color="inherit" component={Link} to="/create">
            Create
          </Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4, mb: 8 }}>
        <SessionTicker />
        <Box>
          <Routes>
            <Route path="/" element={<RecipeList />} />
            <Route path="/recipes" element={<RecipeList />} />
            <Route path="/create" element={<RecipeForm />} />
            <Route path="/cook/:id" element={<CookPage />} />
          </Routes>
        </Box>
      </Container>

      {/* Mini player is shown on all routes except when viewing active cook route - logic is inside component */}
      <MiniPlayer />
    </>
  )
}