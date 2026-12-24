import { initializeMonitoring } from './monitoring'

// Evaluated once before createRoot; React StrictMode does not duplicate SDK initialization.
initializeMonitoring(import.meta.env)
