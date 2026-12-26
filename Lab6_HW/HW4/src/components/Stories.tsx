import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
const stories = [
  { _id: 'listen', title: 'Listen before sharing', body: 'A fictional community reminder: keep context alongside each image and separate observations from assumptions.', image: '/media/courtyard.svg' },
  { _id: 'context', title: 'Keep the whole picture', body: 'Original demo illustration. A caption can provide context; a personal review mark is never proof that an event occurred.', image: '/media/plaza.svg' },
  { _id: 'care', title: 'Make room for care', body: 'Fictional voices, thoughtful participation. Avoid sharing private information or identifying real people without permission.', image: '/media/archive.svg' },
]
// Adapted HW1 stable IDs, native modal, keyboard navigation and focus return.
export function Stories() {
  const [index, setIndex] = useState(0), [open, setOpen] = useState(false)
  const id = useId(), dialog = useRef<HTMLDialogElement>(null), close = useRef<HTMLButtonElement>(null), opener = useRef<HTMLElement | null>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const active = stories[index]!
  useEffect(() => { if (open && !dialog.current?.open) { dialog.current?.showModal(); close.current?.focus() } }, [open])
  function move(next: number, focus = false) { const value = (next + stories.length) % stories.length; setIndex(value); if (focus) { buttons.current[value]?.focus(); buttons.current[value]?.scrollIntoView({ block: 'nearest', inline: 'nearest' }) } }
  function keys(event: KeyboardEvent, focus = false) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(index + (event.key === 'ArrowRight' ? 1 : -1), focus) }
    if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); move(event.key === 'Home' ? 0 : stories.length - 1, focus) }
    if (event.key === 'Tab' && event.currentTarget === dialog.current) {
      const items = dialog.current?.querySelectorAll('button'); const first = items?.[0], last = items?.[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
  }
  return <section id="stories" aria-labelledby={`${id}-title`} aria-roledescription="carousel">
    <div className="section-heading"><div><p className="eyebrow">From the community</p><h2 id={`${id}-title`}>A moment of perspective</h2></div><div className="story-controls"><button type="button" aria-label="Previous story" onClick={() => move(index - 1)}>←</button><button type="button" aria-label="Next story" onClick={() => move(index + 1)}>→</button></div></div>
    <ul className="story-strip" aria-label="Fictional Stories" onKeyDown={(event) => keys(event, true)}>{stories.map((story, position) => <li key={story._id}><button ref={(node) => { buttons.current[position] = node }} className="story-tile" aria-pressed={index === position} aria-haspopup="dialog" onClick={(event) => { setIndex(position); opener.current = event.currentTarget; setOpen(true) }}><img src={story.image} alt="" width="400" height="280" /><span><small>Fictional story · 0{position + 1}</small><strong>{story.title}</strong></span></button></li>)}</ul>
    <p className="hint" role="status">Story {index + 1} of {stories.length}. Original fictional illustrations and voices.</p>
    <dialog ref={dialog} onKeyDown={(event) => keys(event)} aria-labelledby={`${id}-dialog-title`} onClose={() => { setOpen(false); opener.current?.focus() }}><div className="dialog-top"><span className="tag">Fictional story</span><button ref={close} type="button" onClick={() => dialog.current?.close()}>Close story</button></div><img src={active.image} alt="Original fictional community illustration" width="800" height="500" /><h2 id={`${id}-dialog-title`}>{active.title}</h2><p>{active.body}</p><div className="dialog-bottom"><button type="button" onClick={() => move(index - 1)}>Previous</button><button type="button" onClick={() => move(index + 1)}>Next</button></div></dialog>
  </section>
}
