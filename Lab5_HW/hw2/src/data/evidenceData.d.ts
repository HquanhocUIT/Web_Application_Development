export interface DemoPlayer {
  name: 'Himass' | 'TanVuu';
  initials: string;
  color: 'mint' | 'violet';
  status: string;
  stage: string;
}

export interface DemoTimelineEntry {
  timestamp: string;
  player: DemoPlayer['name'];
  title: string;
  detail: string;
  kind: 'ban-log' | 'handcam' | 'replay';
  simulated: true;
}

export const players: DemoPlayer[];
export const metrics: Array<{ name: string; value: string; unit: string; foot: string; icon: string; tone: string }>;
export const telemetry: { fpsStability: number; verticalRecoilDeg: number; desyncMs: number; dataStatus: 'simulated' };
export const banTimeline: DemoTimelineEntry[];
