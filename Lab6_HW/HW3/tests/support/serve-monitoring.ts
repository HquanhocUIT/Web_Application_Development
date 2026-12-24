import { startMonitoringServer } from './monitoring-server'

const host = await startMonitoringServer()
console.info(`Local SDK verification collector: ${host.origin}`)
for (const signal of ['SIGTERM', 'SIGINT'] as const) process.once(signal, () => { void host.close().then(() => process.exit(0)) })
