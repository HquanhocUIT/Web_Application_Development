import { readVital, vitalNames, type VitalName, type VitalSample } from './vitals'

export type VitalRegistrar = (report: (metric: unknown) => void, options: { reportAllChanges: boolean }) => void
export type VitalRegistrars = Record<VitalName, VitalRegistrar>

/** Page-lifetime registration; no React effects and no duplicate StrictMode listeners. */
export function createVitalTracker(registrars: VitalRegistrars, report: (sample: VitalSample) => void, supports: (name: VitalName) => boolean) {
  const attempted = new Set<VitalName>(), started = new Set<VitalName>(), last = new Map<VitalName, number>()
  return (): readonly VitalName[] => {
    for (const name of vitalNames) {
      try {
        if (attempted.has(name) || !supports(name)) continue
        attempted.add(name)
        registrars[name]((raw) => {
          const sample = readVital(raw)
          if (!sample || sample.name !== name || last.get(name) === sample.value) return
          try { report(sample); last.set(name, sample.value) } catch { /* A telemetry failure must not break user interaction. */ }
        }, { reportAllChanges: true })
        started.add(name)
      } catch { /* Unsupported/failed registration stays absent, never a fabricated zero or retry loop. */ }
    }
    return [...started]
  }
}
