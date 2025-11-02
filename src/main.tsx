import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { CssBaseline } from '@mui/material'
import App from './App'
import { store } from './store'
import { ThemeProvider } from "@mui/material/styles";
import theme from "./theme";


createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
      <ThemeProvider theme={theme}>
        <App />
        </ThemeProvider>
        <CssBaseline />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
)