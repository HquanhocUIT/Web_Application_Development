import { feedCursorSchema, type FeedCursor } from '../../shared/contracts.js'
import { AppError } from '../domain/errors.js'

export function encodeCursor(cursor: FeedCursor): string {
  return Buffer.from(JSON.stringify(feedCursorSchema.parse(cursor))).toString('base64url')
}

export function decodeCursor(value: string): FeedCursor {
  try {
    if (value.length > 1024 || !/^[A-Za-z0-9_-]+$/.test(value)) throw new Error('Invalid encoding')
    const decoded = Buffer.from(value, 'base64url')
    if (decoded.toString('base64url') !== value) throw new Error('Noncanonical encoding')
    return feedCursorSchema.parse(JSON.parse(decoded.toString('utf8')) as unknown)
  } catch {
    throw new AppError(400, 'INVALID_CURSOR', 'Invalid feed cursor.')
  }
}
