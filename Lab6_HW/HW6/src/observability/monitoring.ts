// Compatible internal imports; the required HW6 entry owns SDK initialization.
export { initializeObservability as initializeMonitoring, monitoringOptions, readMonitoringConfig } from '../lib/observability'
export { scrubEvent, scrubSpan, type StreamedSpan } from './privacy'
