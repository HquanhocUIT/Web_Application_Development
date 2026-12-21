import { expect, test, vi } from 'vitest'
import { createUploadController, type Transfer } from './controller.js'
import type { CreatePostInput, CreatedPostResponse, Post } from '../../shared/contracts.js'

const id = '12345678-1234-4234-8234-123456789012'
const uploadId = '22345678-1234-4234-8234-123456789012'
const file = () => new File(['image-bytes'], 'evidence.png', { type: 'image/png' })
const text = { caption: 'Replay evidence', altText: 'Illustrative replay' }
const post = (): Post => ({
  _id: '1234567890abcdef12345678', authorUid: 'member', clientMutationId: id, ...text,
  mediaUrl: 'https://cdn.example.test/media?versionId=v1', contentType: 'image/png', size: 11,
  revision: 1, createdAt: '2026-12-21T00:00:00.000Z', updatedAt: '2026-12-21T00:00:00.000Z',
})
function deferred<T>() {
  let resolve: (value: T) => void = () => {}
  let reject: (error: Error) => void = () => {}
  const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail })
  return { promise, resolve, reject }
}
function fixture(transfer: Transfer, save = vi.fn(async (input: CreatePostInput): Promise<CreatedPostResponse> => ({ post: { ...post(), clientMutationId: input.clientMutationId, caption: input.caption, altText: input.altText }, created: true, realtime: 'pending' }))) {
  const previews = { createObjectURL: vi.fn(() => 'blob:test-preview'), revokeObjectURL: vi.fn() }
  const controller = createUploadController({ uid: 'member', api: { save }, transfer, previews, newId: () => id })
  return { controller, previews, save }
}

test('adds stable optimism before networking and reconciles a successful post exactly once', async () => {
  const upload = deferred<string>()
  const f = fixture(() => upload.promise)
  expect(f.controller.submit(file(), text)).toBe(id)
  const optimistic = f.controller.getSnapshot().drafts[0]
  expect(optimistic?._id).toBe(`pending:${id}`)
  expect(optimistic?.status).toBe('signing')
  expect(f.save).not.toHaveBeenCalled()
  upload.resolve(uploadId)
  await vi.waitFor(() => expect(f.controller.getSnapshot().posts).toHaveLength(1))
  expect(f.controller.getSnapshot().drafts).toHaveLength(0)
  f.controller.receive([post(), post()])
  expect(f.controller.getSnapshot().posts).toHaveLength(1)
  expect(f.previews.revokeObjectURL).toHaveBeenCalledOnce()
})

test('failed upload rolls optimism back to a retryable draft and retries transfer with unchanged identity/text', async () => {
  const transfer = vi.fn<Transfer>().mockRejectedValueOnce(new Error('test offline')).mockResolvedValueOnce(uploadId)
  const f = fixture(transfer)
  f.controller.submit(file(), text)
  await vi.waitFor(() => expect(f.controller.getSnapshot().drafts[0]?.status).toBe('failed'))
  expect(f.controller.getSnapshot().posts).toHaveLength(0)
  expect(f.save).not.toHaveBeenCalled()
  expect(f.controller.getSnapshot().drafts[0]?._id).toBe(`pending:${id}`)
  f.controller.retry(id)
  await vi.waitFor(() => expect(f.controller.getSnapshot().posts).toHaveLength(1))
  expect(transfer).toHaveBeenCalledTimes(2)
  expect(f.save.mock.calls[0]?.[0]).toMatchObject({ ...text, uploadId, clientMutationId: id })
})

test('lost save acknowledgement retries the same completed upload without uploading again', async () => {
  const transfer = vi.fn<Transfer>().mockResolvedValue(uploadId)
  const save = vi.fn(async (input: CreatePostInput): Promise<CreatedPostResponse> => {
    if (input.clientMutationId !== id) throw new Error('Unexpected mutation')
    return { post: post(), created: false, realtime: 'pending' }
  }).mockRejectedValueOnce(new Error('test response lost after commit'))
  const f = fixture(transfer, save)
  f.controller.submit(file(), text)
  await vi.waitFor(() => expect(f.controller.getSnapshot().drafts[0]?.status).toBe('failed'))
  expect(f.controller.getSnapshot().drafts[0]?.saveMayHaveSucceeded).toBe(true)
  f.controller.retry(id)
  await vi.waitFor(() => expect(f.controller.getSnapshot().posts).toHaveLength(1))
  expect(transfer).toHaveBeenCalledTimes(1)
  expect(save).toHaveBeenCalledTimes(2)
  expect(save.mock.calls[1]?.[0]).toEqual(save.mock.calls[0]?.[0])
})

test('canonical delivery before a failed API acknowledgement wins and late completion cannot roll it back', async () => {
  const saveResult = deferred<CreatedPostResponse>()
  const save = vi.fn(async () => saveResult.promise)
  const f = fixture(async () => uploadId, save)
  f.controller.submit(file(), text)
  await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1))
  f.controller.receive([post()])
  saveResult.reject(new Error('test late connection failure'))
  await Promise.resolve()
  expect(f.controller.getSnapshot().drafts).toHaveLength(0)
  expect(f.controller.getSnapshot().posts).toHaveLength(1)
  f.controller.receive([{ ...post(), revision: 2 }, post()])
  expect(f.controller.getSnapshot().posts[0]?.revision).toBe(2)
})

test('cancel rolls back, ignores late progress/completion, and dispose aborts/revokes all previews', async () => {
  const upload = deferred<string>()
  let progress: Parameters<Transfer>[2] = () => {}
  let signal: AbortSignal | undefined
  const f = fixture((_file, nextSignal, nextProgress, start) => { signal = nextSignal; progress = nextProgress; start(); return upload.promise })
  f.controller.submit(file(), text)
  expect(f.controller.getSnapshot().drafts[0]?.status).toBe('uploading')
  progress({ loaded: 3, total: 10, percent: 30 })
  f.controller.cancel(id)
  expect(signal?.aborted).toBe(true)
  progress({ loaded: 10, total: 10, percent: 100 })
  upload.resolve(uploadId)
  await Promise.resolve()
  expect(f.controller.getSnapshot().drafts[0]?.status).toBe('cancelled')
  expect(f.save).not.toHaveBeenCalled()
  f.controller.dispose()
  f.controller.dispose()
  expect(f.controller.getSnapshot()).toEqual({ drafts: [], posts: [] })
  expect(f.previews.revokeObjectURL).toHaveBeenCalledOnce()
})

test('invalid input creates no preview or request; logout disposal prevents a late save reviving private state', async () => {
  const saveResult = deferred<CreatedPostResponse>()
  const save = vi.fn(async () => saveResult.promise)
  const transfer = vi.fn<Transfer>().mockResolvedValue(uploadId)
  const f = fixture(transfer, save)
  expect(() => f.controller.submit(file(), { ...text, caption: ' ' })).toThrow()
  expect(f.previews.createObjectURL).not.toHaveBeenCalled()
  expect(transfer).not.toHaveBeenCalled()
  f.controller.submit(file(), text)
  await vi.waitFor(() => expect(save).toHaveBeenCalled())
  f.controller.dispose()
  saveResult.resolve({ post: post(), created: true, realtime: 'pending' })
  await Promise.resolve()
  expect(f.controller.getSnapshot()).toEqual({ drafts: [], posts: [] })
  expect(() => f.controller.submit(file(), text)).toThrow(/session changed/i)
})

test('cancelling an ambiguous save keeps its identity for retry and ignores the old response', async () => {
  const first = deferred<CreatedPostResponse>()
  const transfer = vi.fn<Transfer>().mockResolvedValue(uploadId)
  const save = vi.fn(async (input: CreatePostInput): Promise<CreatedPostResponse> => ({ post: { ...post(), clientMutationId: input.clientMutationId }, created: false, realtime: 'pending' }))
    .mockImplementationOnce(() => first.promise)
  const f = fixture(transfer, save)
  f.controller.submit(file(), text)
  await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1))
  f.controller.cancel(id)
  expect(f.controller.getSnapshot().drafts[0]?.error).toMatch(/may already be published/)
  f.controller.retry(id)
  await vi.waitFor(() => expect(f.controller.getSnapshot().posts).toHaveLength(1))
  first.reject(new Error('late cancelled save'))
  await Promise.resolve()
  expect(transfer).toHaveBeenCalledOnce()
  expect(save.mock.calls[1]?.[0]).toEqual(save.mock.calls[0]?.[0])
  expect(f.controller.getSnapshot().posts).toHaveLength(1)
  expect(f.controller.getSnapshot().drafts).toHaveLength(0)
})
