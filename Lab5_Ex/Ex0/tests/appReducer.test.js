import assert from 'node:assert/strict'
import test from 'node:test'
import { appReducer, initialAppState } from '../src/state/appReducer.js'

test('initial app state starts in dark theme on the reels tab', () => {
  assert.deepEqual(initialAppState, { theme: 'dark', activeTab: 'reels' })
})

test('theme toggle alternates between dark and light without mutating state', () => {
  const darkState = { ...initialAppState }
  const lightState = appReducer(darkState, { type: 'TOGGLE_THEME' })
  const nextDarkState = appReducer(lightState, { type: 'TOGGLE_THEME' })

  assert.equal(darkState.theme, 'dark')
  assert.equal(lightState.theme, 'light')
  assert.equal(nextDarkState.theme, 'dark')
  assert.notEqual(lightState, darkState)
})

test('active tab action returns a new state with the requested tab', () => {
  const nextState = appReducer(initialAppState, { type: 'SET_ACTIVE_TAB', tab: 'saved' })

  assert.deepEqual(nextState, { theme: 'dark', activeTab: 'saved' })
  assert.deepEqual(initialAppState, { theme: 'dark', activeTab: 'reels' })
})

test('unknown actions return the original state', () => {
  assert.equal(appReducer(initialAppState, { type: 'UNKNOWN' }), initialAppState)
})
