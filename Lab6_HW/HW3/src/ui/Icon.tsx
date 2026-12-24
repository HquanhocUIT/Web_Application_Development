export function Icon({ name }: { name: 'arrow' | 'refresh' | 'ball' | 'chevron' | 'close' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {name === 'arrow' && <path d="M5 12h14m-6-6 6 6-6 6" />}
    {name === 'refresh' && <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M6.1 6.1A8 8 0 0 1 20 12M4 12a8 8 0 0 0 13.9 5.9" /></>}
    {name === 'ball' && <><circle cx="12" cy="12" r="9" /><path d="m12 7 5 4-2 6H9l-2-6zM12 3v4M3.5 9l3.5 2m10 0 3.5-2M7 20l2-3m6 0 2 3" /></>}
    {name === 'chevron' && <path d="m9 5 7 7-7 7" />}
    {name === 'close' && <path d="m6 6 12 12M18 6 6 18" />}
  </svg>
}
