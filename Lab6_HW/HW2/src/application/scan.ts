import { extname } from 'node:path'
import { checkBudget, isEnv, isExample, limits, safePath, scanReportSchema, ScanError } from '../domain/report.js'
import type { Finding, GitState, ScanInput, ScanReport, SkipReason } from '../domain/report.js'

type Entry = { path: string; absolute: string; reason?: SkipReason }
export interface ScanPorts {
  directory(root: string, path: string): Promise<string>
  walk(root: string, directory: string, signal: AbortSignal | undefined, started: number): AsyncIterable<Entry>
  read(root: string, absolute: string, maxBytes: number): Promise<Buffer>
  git(root: string, signal?: AbortSignal): Promise<{ available: boolean; states: ReadonlyMap<string, GitState[]> }>
  detect(path: string, source: string): { findings: Finding[]; syntaxError: boolean; truncated: boolean }
}
const textExtensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts', '.json', '.yaml', '.yml', '.toml', '.ini', '.conf', '.config', '.properties', '.xml', '.html', '.css', '.scss', '.sh', '.ps1', '.md', '.txt'])

export function createScanner(projects: ReadonlyMap<string, string>, ports: ScanPorts) {
  let active = false
  return async (input: ScanInput, signal?: AbortSignal): Promise<ScanReport> => {
    if (active) throw new ScanError('unavailable')
    active = true
    try {
      const root = projects.get(input.projectId)
      if (!root) throw new ScanError('scope')
      const started = Date.now()
      checkBudget(signal, started)
      let directory: string
      try { directory = await ports.directory(root, input.directory) } catch { throw new ScanError('scope') }
      const git = await ports.git(root, signal)
      checkBudget(signal, started)
      const report: ScanReport = { projectId: input.projectId, findings: [], envFiles: [],
        coverage: { visited: 0, scanned: 0, bytes: 0, skipped: 0, truncated: false, git: git.available ? 'available' : 'unavailable', skips: [] },
        limitations: ['Heuristic detection cannot resolve all dynamic, encoded or unknown credentials; findings do not verify credential validity.', 'Excluded, unsupported, binary, oversized, unreadable or unapproved ignored env contents are not inspected.', 'Portable filesystem checks do not eliminate hostile concurrent path replacement; use operator-controlled roots.'] }
      const envPaths = new Set<string>()
      const statesFor = (path: string): GitState[] => git.states.get(path) ??
        ([...git.states].some(([parent, states]) => parent.endsWith('/') && path.startsWith(parent) && states.includes('ignored')) ? ['ignored'] : [git.available ? 'clean' : 'unknown'])
      const addEnv = (path: string) => {
        if (!isEnv(path) || envPaths.has(path)) return
        if (report.envFiles.length >= limits.entries) { report.coverage.truncated = true; return }
        envPaths.add(path)
        report.envFiles.push({ path: safePath(path), example: isExample(path), states: statesFor(path) })
      }
      const skip = (path: string, reason: SkipReason) => {
        report.coverage.skipped++
        if (report.coverage.skips.length < limits.skips) report.coverage.skips.push({ path: safePath(path), reason })
        else report.coverage.truncated = true
        if (['entry-limit', 'byte-limit', 'depth-limit', 'syntax-error', 'unreadable'].includes(reason)) report.coverage.truncated = true
      }
      for await (const entry of ports.walk(root, directory, signal, started)) {
        checkBudget(signal, started)
        if (entry.reason === 'entry-limit') { skip(entry.path, entry.reason); break }
        report.coverage.visited++
        if (entry.reason) { skip(entry.path, entry.reason); continue }
        addEnv(entry.path)
        if (isEnv(entry.path) && statesFor(entry.path).includes('ignored') && !input.includeIgnoredEnv) { skip(entry.path, 'ignored-env'); continue }
        if (!isEnv(entry.path) && !textExtensions.has(extname(entry.path).toLowerCase()) && !/(?:^|\/)(?:Dockerfile|\.npmrc|\.yarnrc)$/i.test(entry.path)) { skip(entry.path, 'unsupported'); continue }
        const remaining = limits.totalBytes - report.coverage.bytes
        if (remaining <= 0) { skip(entry.path, 'byte-limit'); break }
        let data: Buffer
        try { data = await ports.read(root, entry.absolute, Math.min(remaining, limits.fileBytes)) }
        catch (error) { skip(entry.path, error instanceof RangeError ? remaining < limits.fileBytes ? 'byte-limit' : 'oversized' : 'unreadable'); continue }
        checkBudget(signal, started)
        report.coverage.bytes += data.length
        if (data.includes(0)) { skip(entry.path, 'binary'); continue }
        let source: string
        try { source = new TextDecoder('utf-8', { fatal: true }).decode(data) }
        catch { skip(entry.path, 'binary'); continue }
        const result = ports.detect(entry.path, source)
        checkBudget(signal, started)
        report.coverage.scanned++
        if (result.syntaxError) skip(entry.path, 'syntax-error')
        const capacity = limits.findings - report.findings.length
        report.findings.push(...result.findings.slice(0, capacity))
        if (result.truncated || result.findings.length > capacity) report.coverage.truncated = true
      }
      // Include deleted/renamed .env paths reported by Git, restricted to selected subtree.
      const prefix = input.directory === '.' ? '' : input.directory + '/'
      for (const path of git.states.keys()) if (!prefix || path.startsWith(prefix)) addEnv(path)
      checkBudget(signal, started)
      return scanReportSchema.parse(report)
    } catch (error) {
      throw error instanceof ScanError ? error : new ScanError('unavailable')
    } finally { active = false }
  }
}
