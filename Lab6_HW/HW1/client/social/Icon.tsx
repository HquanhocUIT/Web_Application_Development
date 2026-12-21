const paths = {
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  stories: 'M4 5h16v14H4z M8 2v3 M16 2v3 M8 19v3 M16 19v3 M9 9l6 3-6 3Z',
  plus: 'M12 5v14 M5 12h14',
  left: 'm14 6-6 6 6 6', right: 'm10 6 6 6-6 6', close: 'm6 6 12 12 M18 6 6 18',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  bookmark: 'M6 3h12v18l-6-4-6 4Z',
  search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  refresh: 'M20 7v5h-5 M4 17v-5h5 M6.1 6.1a8.3 8.3 0 0 1 13.2 2 M17.9 17.9a8.3 8.3 0 0 1-13.2-2',
  image: 'M3 3h18v18H3z m0 14 5-5 4 4 3-3 6 6 M8 7h.01',
  check: 'm5 12 4 4L19 6',
} as const
export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]} /></svg>
}
