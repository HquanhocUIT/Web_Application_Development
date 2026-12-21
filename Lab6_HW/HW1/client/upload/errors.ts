export class UploadFailure extends Error {
  constructor(public readonly code: 'POLICY_EXPIRED' | 'UNSAFE_DESTINATION' | 'INVALID_RESPONSE' | 'NETWORK' | 'STORAGE_REJECTED' | 'TIMEOUT' | 'API', message: string, public readonly status?: number) {
    super(message)
    this.name = 'UploadFailure'
  }
}
export function abortError(): DOMException { return new DOMException('Upload cancelled.', 'AbortError') }
