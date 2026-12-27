import './validation'
import './observability/instrument'
import './ui/styles.css'
import { captureException } from '@sentry/react'

// Monitoring starts synchronously before any dashboard code. A module boundary
// lets the browser process pending work between instrumentation and React boot.
void import('./bootstrap').catch((error: unknown) => {
  captureException(error)
  const root = document.getElementById('root')
  if (root) {
    const main = document.createElement('main')
    const title = document.createElement('h1')
    title.textContent = 'Matchday could not start'
    const detail = document.createElement('p')
    detail.textContent = 'Reload this page to retry. If the problem continues, contact the site operator.'
    main.append(title, detail)
    root.replaceChildren(main)
  }
})
