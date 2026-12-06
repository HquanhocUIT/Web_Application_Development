export const players = [
  { name: 'Himass', initials: 'HM', color: 'mint', status: 'SAMPLE PROFILE', stage: 'Quarterfinal · illustrative' },
  { name: 'TanVuu', initials: 'TV', color: 'violet', status: 'SAMPLE PROFILE', stage: 'Quarterfinal · illustrative' },
];

export const telemetry = {
  fpsStability: 97.4,
  verticalRecoilDeg: 3.8,
  desyncMs: 42,
  dataStatus: 'simulated',
};

export const metrics = [
  { name: 'FPS stability', value: telemetry.fpsStability.toFixed(1), unit: '%', foot: 'Simulated 60 FPS input', icon: '↗', tone: 'mint' },
  { name: 'Vertical recoil', value: `+${telemetry.verticalRecoilDeg.toFixed(1)}`, unit: '°', foot: 'Illustrative estimate', icon: '⌁', tone: 'blue' },
  { name: 'Desync window', value: String(telemetry.desyncMs), unit: 'ms', foot: 'Illustrative offset', icon: '◷', tone: 'violet' },
];

export const banTimeline = [
  { timestamp: '02:14.280', player: 'Himass', title: 'Server log · review flag', detail: 'Detection event recorded in the demo timeline.', kind: 'ban-log', simulated: true },
  { timestamp: '02:14.322', player: 'Himass', title: 'Handcam · reference frame (demo)', detail: 'Illustrative 60 FPS frame marker · estimated offset 42 ms.', kind: 'handcam', simulated: true },
  { timestamp: '02:14.610', player: 'Himass', title: 'Replay · recoil sample', detail: 'Vertical movement sample marked for comparison.', kind: 'replay', simulated: true },
];
