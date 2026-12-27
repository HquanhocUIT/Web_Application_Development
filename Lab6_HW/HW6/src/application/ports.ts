import type { Snapshot } from '../domain/contracts'

export interface FootballProvider {
  load(signal: AbortSignal): Promise<Snapshot>
}

export class FeedError extends Error {
  constructor(message: string, readonly retryAfterMs = 0) { super(message); this.name = 'FeedError' }
}
