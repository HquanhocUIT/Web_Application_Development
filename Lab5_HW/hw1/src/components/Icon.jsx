const paths = {
  activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  arrowDownRight: <path d="M7 7l10 10M17 7v10H7" />,
  arrowUpRight: <path d="M7 17 17 7M7 7h10v10" />,
  bookmark: <path d="M6 4h12v17l-6-4-6 4z" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  circleHelp: <><circle cx="12" cy="12" r="10" /><path d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 4M12 17h.01" /></>,
  crosshair: <><circle cx="12" cy="12" r="8" /><path d="M12 2v4m0 12v4M2 12h4m12 0h4" /></>,
  flame: <path d="M12 22c4.4 0 7-3 7-7 0-3-1.5-5-4-7-.2 2-1 3-2 3-1-3-2-5-5-8 0 4-1 6-3 9-2 4 0 10 7 10Z" />,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z" /></>,
  radio: <><circle cx="12" cy="12" r="2" /><path d="M16.2 7.8a6 6 0 0 1 0 8.4m-8.4 0a6 6 0 0 1 0-8.4m11.3-2.9a10 10 0 0 1 0 14.2m-14.2 0a10 10 0 0 1 0-14.2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9L16 21h-3l-.4-2.1a8 8 0 0 1-1.6-.9l-1.6.6-1.5-2.5 1.4-1.1a8 8 0 0 1 0-1.8l-1.4-1.1 1.5-2.5 1.6.6a8 8 0 0 1 1.6-.9L13 7h3l.3 2.1a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2.1Z" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  swords: <><path d="m14.5 17.5 3 3 3-3-3-3m-1 1 4-4 1-7-7 1-4 4M9.5 6.5l-3-3-3 3 3 3m1-1-4 4-1 7 7-1 4-4m-5 1 5 5m-2-8 5 5" /></>,
  volume: <><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13" /></>,
  volumeX: <><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m16 9 5 6m0-6-5 6" /></>,
  zap: <path d="m13 2-3 9h7L9 22l3-9H5z" />,
  audio: <><path d="M2 10v4m4-8v12m4-16v20m4-15v10m4-14v18m4-12v6" /></>,
  scan: <><path d="M3 7V5a2 2 0 0 1 2-2h2m12 0h2a2 2 0 0 1 2 2v2M3 17v2a2 2 0 0 0 2 2h2m12 0h2a2 2 0 0 0 2-2v-2M3 12h18" /></>,
  play: <><path d="m8 5 12 7-12 7z" /></>,
  pause: <><path d="M8 5h3v14H8zM15 5h3v14h-3z" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  expand: <><path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3" /></>,
  focus: <><circle cx="12" cy="12" r="3" /><path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3" /></>,
};

function Icon({ name, size = 16, className = '', fill = 'none' }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export { Icon };
