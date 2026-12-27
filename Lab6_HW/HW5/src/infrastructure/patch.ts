import { createTwoFilesPatch } from 'diff'
import { detect } from './detect.js'

export function unsafeSource(path: string, source: string): boolean {
  const controls = [...source].some((char) => { const code = char.charCodeAt(0); return code < 32 && ![9, 10, 13].includes(code) || code >= 0x202a && code <= 0x202e || code >= 0x2066 && code <= 0x2069 })
  return controls || /\bvalue\s*=|\b(?:password|authorization|token|api[_-]?key)\s*[:=]/i.test(source) || detect(path, source).findings.length > 0
}

export function unifiedDiff(path: string, before: string, after: string): string {
  return createTwoFilesPatch(`a/${path}`, `b/${path}`, before, after, '', '', { context: 3 })
}
