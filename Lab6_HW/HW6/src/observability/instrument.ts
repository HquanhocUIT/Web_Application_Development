import { initializeObservability } from '../lib/observability'

// Evaluated before createRoot, once per module; never a StrictMode component effect.
initializeObservability(import.meta.env)
