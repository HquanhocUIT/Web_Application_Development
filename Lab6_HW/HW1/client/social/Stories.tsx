import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { selectedStory, type Story } from './contracts.js'
import { demoStories } from './demo.js'
import { Icon } from './Icon.js'

export function Stories({ stories = demoStories }: { stories?: readonly Story[] }) {
  const id = useId()
  const [activeId, setActiveId] = useState(stories[0]?._id ?? '')
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const active = selectedStory(stories, activeId) ?? stories[0]
  const index = active ? stories.findIndex((story) => story._id === active._id) : -1
  // Native dialog/focus restoration adapted from Lab4_HW/hw1's gallery.
  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) { dialog.current.showModal(); close.current?.focus() }
  }, [open])
  function choose(raw: unknown, focus = false) {
    const next = selectedStory(stories, raw)
    if (!next) return
    setActiveId(next._id)
    const button = buttons.current.get(next._id)
    button?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    if (focus) button?.focus()
  }
  function move(direction: number, focus = false) { choose(stories[(index + direction + stories.length) % stories.length]?._id, focus) }
  function keyboard(event: KeyboardEvent, focus = false) {
    if (event.key === 'Tab' && event.currentTarget === dialog.current) {
      const controls = dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
      const first = controls?.[0]
      const last = controls?.[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1, focus) }
    if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); choose(stories[event.key === 'Home' ? 0 : stories.length - 1]?._id, focus) }
  }
  return <section id="stories" className="stories-section" aria-roledescription="carousel" aria-labelledby={`${id}-heading`}>
    <div className="section-heading">
      <div><p className="eyebrow">A little closer</p><h2 id={`${id}-heading`}>Community stories</h2></div>
      <div className="carousel-controls">
        <button type="button" className="icon-button secondary" aria-label="Previous story" disabled={!active} onClick={() => move(-1)}><Icon name="left" /></button>
        <button type="button" className="icon-button secondary" aria-label="Next story" disabled={!active} onClick={() => move(1)}><Icon name="right" /></button>
      </div>
    </div>
    <p className="sr-only" role="status">{active ? `Story ${index + 1} of ${stories.length}: ${active.title}` : 'No stories are available.'}</p>
    <ul className="story-strip" aria-label="Choose a fictional story" onKeyDown={(event) => keyboard(event, true)}>
      {stories.map((story) => <li key={story._id}>
        <button type="button" className="story-tile" aria-haspopup="dialog" aria-pressed={active?._id === story._id}
          ref={(node) => { if (node) buttons.current.set(story._id, node); else buttons.current.delete(story._id) }}
          onClick={(event) => { choose(story._id); opener.current = event.currentTarget; setOpen(true) }}>
          <img src={story.media} alt="" width="300" height="400" fetchPriority={story === stories[0] || story === stories[1] ? 'high' : 'auto'} />
          <span className={`avatar avatar--${story.author.tone}`}>{story.author.initials}</span>{' '}
          <span className="story-label"><strong>{story.title}</strong>{' '}<span>{story.author.name}</span></span>
        </button>
      </li>)}
    </ul>
    <p className="fiction-note">Fictional people and moments, illustrated for this demo.</p>
    {!active && <p role="status">No stories yet. Check back for a new perspective.</p>}
    <dialog ref={dialog} className="story-dialog" aria-labelledby={`${id}-story-title`} onKeyDown={(event) => keyboard(event)} onClose={() => { setOpen(false); opener.current?.focus() }}>
      {active && <>
        <div className="dialog-top"><span className="badge">Fictional story · {index + 1} of {stories.length}</span><button ref={close} type="button" className="icon-button secondary" aria-label="Close story" onClick={() => dialog.current?.close()}><Icon name="close" /></button></div>
        <img src={active.media} alt={active.description} width="960" height="600" />
        <div className="story-dialog-body"><p className="eyebrow">{active.author.name}</p><h2 id={`${id}-story-title`}>{active.title}</h2><p>{active.body}</p></div>
        <div className="dialog-bottom"><button type="button" className="secondary" onClick={() => move(-1)}><Icon name="left" />Previous</button><button type="button" onClick={() => move(1)}>Next story<Icon name="right" /></button></div>
      </>}
    </dialog>
  </section>
}
