import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { readConfig } from './application/config'

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')
const config = readConfig(import.meta.env)
createRoot(root).render(<StrictMode><main><h1>Man Dan FC</h1><p>{config.mode === 'demo' ? 'Fictional demo' : 'Live feed configured'}</p></main></StrictMode>)
