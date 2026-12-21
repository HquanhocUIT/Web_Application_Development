import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.js'
import { AuthProvider } from './auth/AuthProvider.js'
import './styles.css'

// Adapted from Lab6_Ex/Ex0/src/main.tsx.
const root = document.getElementById('root')
if (!root) throw new Error('Missing root element.')
createRoot(root).render(<StrictMode><AuthProvider><App /></AuthProvider></StrictMode>)
