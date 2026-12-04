import assert from 'node:assert/strict'
import test from 'node:test'
import { syncDocumentTheme } from '../src/context/themeSync.js'

test('theme synchronization assigns the reducer theme without inverting the DOM value', () => {
  const root = { dataset: { theme: 'light' } }

  syncDocumentTheme('dark', root)
  assert.equal(root.dataset.theme, 'dark')

  syncDocumentTheme('light', root)
  assert.equal(root.dataset.theme, 'light')
})
