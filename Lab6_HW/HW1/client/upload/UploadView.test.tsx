import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { UploadView } from './UploadView.js'
import { createUploadController, type Transfer } from './controller.js'
import type { CreatedPostResponse, CreatePostInput } from '../../shared/contracts.js'

afterEach(cleanup)
function fixture(transfer: Transfer) {
  const save = vi.fn(async (input: CreatePostInput): Promise<CreatedPostResponse> => ({
    created: true, realtime: 'pending', post: {
      _id: '1234567890abcdef12345678', authorUid: 'member', clientMutationId: input.clientMutationId,
      caption: input.caption, altText: input.altText, mediaUrl: 'https://cdn.example.test/image', contentType: 'image/png', size: 10, revision: 1,
      createdAt: '2026-12-21T00:00:00.000Z', updatedAt: '2026-12-21T00:00:00.000Z',
    },
  }))
  const controller = createUploadController({ uid: 'member', api: { save }, transfer, previews: { createObjectURL: () => 'blob:test-preview', revokeObjectURL: vi.fn() } })
  render(<UploadView controller={controller} />)
  return { controller, save }
}
function fill() {
  fireEvent.change(screen.getByLabelText('Media file'), { target: { files: [new File(['image-bytes'], 'evidence.png', { type: 'image/png' })] } })
  fireEvent.change(screen.getByLabelText('Caption'), { target: { value: 'Replay evidence' } })
  fireEvent.change(screen.getByLabelText('Media description'), { target: { value: 'Illustrative replay' } })
}

test('composer associates validation errors and focuses invalid input without starting an upload', () => {
  const transfer = vi.fn<Transfer>()
  fixture(transfer)
  fireEvent.click(screen.getByRole('button', { name: 'Share media' }))
  expect(transfer).not.toHaveBeenCalled()
  const file = screen.getByLabelText('Media file')
  expect(file.getAttribute('aria-invalid')).toBe('true')
  expect(document.activeElement).toBe(file)
  expect(screen.getByRole('alert').textContent).toMatch(/highlighted/)
  expect(file.getAttribute('aria-describedby')).toContain('file-error')
})

test('upload progress is real/indeterminate; failure leaves the feed and Retry restores one canonical post', async () => {
  let fail: (error: Error) => void = () => {}
  let progress: Parameters<Transfer>[2] = () => {}
  const transfer = vi.fn<Transfer>().mockImplementationOnce((_file, _signal, onProgress, onStart) => {
    progress = onProgress; onStart()
    return new Promise((_resolve, reject) => { fail = reject })
  }).mockResolvedValueOnce('22345678-1234-4234-8234-123456789012')
  fixture(transfer)
  fill()
  fireEvent.click(screen.getByRole('button', { name: 'Share media' }))
  const feed = screen.getByRole('region', { name: 'Upload feed' })
  expect(within(feed).getAllByRole('article')).toHaveLength(1)
  const meter = screen.getByRole('progressbar')
  expect(meter.hasAttribute('value')).toBe(false)
  act(() => progress({ loaded: 25, total: 100, percent: 25 }))
  expect(meter.getAttribute('value')).toBe('25')
  await act(async () => fail(new Error('test interrupted upload')))
  expect(within(feed).queryAllByRole('article')).toHaveLength(0)
  expect(screen.getByRole('region', { name: 'Drafts to retry' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Retry upload' }))
  await waitFor(() => expect(within(feed).getAllByRole('article')).toHaveLength(1))
  expect(within(feed).getByRole('article').getAttribute('aria-label')).toMatch(/Published post/)
  expect(screen.queryByRole('region', { name: 'Drafts to retry' })).toBeNull()
})
