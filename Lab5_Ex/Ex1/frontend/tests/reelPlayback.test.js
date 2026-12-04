import assert from 'node:assert/strict'
import test from 'node:test'
import { observeReelPlayback } from '../src/components/reelPlayback.js'

function createObserverFixture() {
  let callback
  let observedElement
  let disconnected = false
  let options

  class FakeIntersectionObserver {
    constructor(onChange, observerOptions) {
      callback = onChange
      options = observerOptions
    }

    observe(element) {
      observedElement = element
    }

    disconnect() {
      disconnected = true
    }
  }

  return {
    Observer: FakeIntersectionObserver,
    get callback() { return callback },
    get observedElement() { return observedElement },
    get disconnected() { return disconnected },
    get options() { return options },
  }
}

function createVideo(play = () => Promise.resolve()) {
  return {
    playCalls: 0,
    pauseCalls: 0,
    play() {
      this.playCalls += 1
      return play()
    },
    pause() {
      this.pauseCalls += 1
    },
  }
}

test('observes the reel container using the 75 percent threshold', () => {
  const fixture = createObserverFixture()
  const container = {}
  const video = createVideo()

  observeReelPlayback({ container, video, Observer: fixture.Observer })

  assert.equal(fixture.observedElement, container)
  assert.deepEqual(fixture.options, { threshold: 0.75 })
})

test('plays only when at least 75 percent of the reel is visible', () => {
  const fixture = createObserverFixture()
  const container = {}
  const video = createVideo()
  observeReelPlayback({ container, video, Observer: fixture.Observer })

  fixture.callback([{ target: container, isIntersecting: true, intersectionRatio: 0.74 }])
  assert.equal(video.playCalls, 0)
  assert.equal(video.pauseCalls, 1)

  fixture.callback([{ target: container, isIntersecting: true, intersectionRatio: 0.75 }])
  assert.equal(video.playCalls, 1)
})

test('pauses the video after it leaves the visibility threshold', () => {
  const fixture = createObserverFixture()
  const container = {}
  const video = createVideo()
  observeReelPlayback({ container, video, Observer: fixture.Observer })

  fixture.callback([{ target: container, isIntersecting: false, intersectionRatio: 0 }])

  assert.equal(video.pauseCalls, 1)
})

test('catches a rejected play promise and reports the playback error', async () => {
  const fixture = createObserverFixture()
  const container = {}
  const video = createVideo(() => Promise.reject(new Error('autoplay denied')))
  const errors = []
  observeReelPlayback({
    container,
    video,
    Observer: fixture.Observer,
    onPlaybackError: (error) => errors.push(error),
  })

  fixture.callback([{ target: container, isIntersecting: true, intersectionRatio: 1 }])
  await new Promise((resolve) => setImmediate(resolve))

  assert.equal(errors.length, 1)
  assert.equal(errors[0].message, 'autoplay denied')
})

test('disconnects the observer and pauses the video during cleanup', () => {
  const fixture = createObserverFixture()
  const video = createVideo()
  const cleanup = observeReelPlayback({ container: {}, video, Observer: fixture.Observer })

  cleanup()

  assert.equal(fixture.disconnected, true)
  assert.equal(video.pauseCalls, 1)
})
