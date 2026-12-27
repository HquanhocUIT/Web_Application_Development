import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { Story } from '../domain/contracts'
import { Icon } from './Icon'

/** Adapted from HW1 Stories: native dialog, stable IDs, pressed state and focus. */
export function Stories({ stories, demo }: { stories: readonly Story[]; demo: boolean }) {
  const id = useId()
  const [selectedId, setSelectedId] = useState(stories[0]?._id ?? '')
  const [openId, setOpenId] = useState<string | null>(null)
  const active = stories.find((story) => story._id === selectedId) ?? stories[0]
  const displayed = stories.find((story) => story._id === openId)
  const index = active ? stories.findIndex((story) => story._id === active._id) : -1
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  function restoreFocus() {
    const fallback = active ? buttons.current.get(active._id) : null
    if (opener.current?.isConnected) opener.current.focus()
    else (fallback ?? heading.current)?.focus()
  }
  useEffect(() => {
    if (openId && !displayed) { dialog.current?.close(); return }
    if (displayed && dialog.current && !dialog.current.open) { dialog.current.showModal(); close.current?.focus() }
  }, [openId, displayed])
  function choose(nextId: string | undefined, focus = false) {
    const next = stories.find((story) => story._id === nextId)
    if (!next) return
    setSelectedId(next._id)
    if (openId) setOpenId(next._id)
    const button = buttons.current.get(next._id)
    // The carousel behind a modal is inert. Do not scroll/reflow it on dialog navigation.
    if (!openId) {
      button?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
      if (focus) button?.focus()
    }
  }
  function move(direction: number, focus = false) {
    if (stories.length) choose(stories[(index + direction + stories.length) % stories.length]?._id, focus)
  }
  function keyboard(event: KeyboardEvent, focus = false) {
    // Keep explicit keyboard behavior adapted from HW1; native dialog is modal/inert.
    if (event.key === 'Tab' && event.currentTarget === dialog.current) {
      const controls = dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
      const first = controls?.[0], last = controls?.[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1, focus) }
    if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); choose(stories[event.key === 'Home' ? 0 : stories.length - 1]?._id, focus) }
  }
  return <section className="stories-section" id="stories" aria-roledescription="carousel" aria-labelledby={`${id}-heading`}>
    <div className="stories-heading"><div><p className="eyebrow">THE VOICES THAT STAY</p><h2 ref={heading} tabIndex={-1} id={`${id}-heading`}>From the stands</h2><p>Post-match fan reaction Stories</p></div>
      <div className="story-controls"><button type="button" className="button-outline previous-story" aria-label="Select previous story" disabled={!active} onClick={() => move(-1)}><Icon name="chevron" /></button><button type="button" className="button-outline" aria-label="Select next story" disabled={!active} onClick={() => move(1)}><Icon name="chevron" /></button></div>
    </div>
    <p className="sr-only" role="status">{active ? `Story ${index + 1} of ${stories.length}: ${active.title}` : 'No post-match reactions yet.'}</p>
    {stories.length ? <ul className="story-strip" aria-label="Choose a post-match story" onKeyDown={(event) => keyboard(event, true)}>{stories.map((story, i) => <li key={story._id}>
      <button type="button" className={`story-tile story-${story.tone}`} aria-haspopup="dialog" aria-pressed={active?._id === story._id}
        ref={(node) => { if (node) buttons.current.set(story._id, node); else buttons.current.delete(story._id) }}
        onClick={(event) => { choose(story._id); opener.current = event.currentTarget; setOpenId(story._id) }}>
        <span className="story-top"><span>FULL TIME / REACTION</span><span>{String(i + 1).padStart(2, '0')}</span></span>
        <span className="story-decoration" aria-hidden="true">“</span>
        <span className="story-tile-body"><strong>{story.title}</strong><span>{story.author}</span></span>
        <span className="story-bottom"><span>{demo ? 'FICTIONAL FAN STORY' : 'CURATED FAN STORY'}</span><Icon name="arrow" /></span>
      </button>
    </li>)}</ul> : <p className="panel empty-state">No reactions yet. Stories appear after a confirmed final match.</p>}
    <p className="stories-note">{demo ? 'Original fictional voices, created for this demo.' : 'Curated reactions linked to completed matches.'} No autoplay. Take it at your own pace.</p>
    <dialog ref={dialog} className={`story-dialog story-${displayed?.tone ?? 'sage'}`} aria-labelledby={`${id}-title`} aria-describedby={`${id}-body`} onKeyDown={(event) => keyboard(event)} onClose={() => { setOpenId(null); restoreFocus() }}>
      <div className="dialog-toolbar"><span>{demo ? 'FICTIONAL FAN STORY' : 'FAN REACTION'}</span><button ref={close} type="button" className="button-outline" aria-label="Close story" onClick={() => dialog.current?.close()}><Icon name="close" /></button></div>
      <div className="story-dialog-content"><p className="eyebrow">{displayed?.author}</p><h2 id={`${id}-title`}>{displayed?.title ?? 'Story unavailable'}</h2><p id={`${id}-body`}>{displayed?.body ?? 'This match or reaction is no longer eligible.'}</p></div>
      <div className="dialog-actions"><button type="button" className="button-outline" onClick={() => move(-1)}>Previous</button><span>{index + 1} / {stories.length}</span><button type="button" className="button-outline" onClick={() => move(1)}>Next story</button></div>
    </dialog>
  </section>
}
