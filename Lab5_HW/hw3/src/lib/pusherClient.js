import Pusher from 'pusher-js';

let pusherInstance = null;
let subscriberCount = 0;
let disconnectTimer = null;

export function acquirePusherClient() {
  const key = import.meta.env.VITE_PUSHER_KEY;
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER;
  if (!key || !cluster) return null;

  if (disconnectTimer) {
    window.clearTimeout(disconnectTimer);
    disconnectTimer = null;
  }

  if (!pusherInstance) {
    pusherInstance = new Pusher(key, { cluster, forceTLS: true });
  }
  subscriberCount += 1;
  return pusherInstance;
}

export function releasePusherClient(client) {
  if (!client || client !== pusherInstance) return;
  subscriberCount = Math.max(0, subscriberCount - 1);
  if (subscriberCount !== 0) return;

  // A short grace period avoids reconnecting during React StrictMode effect replay.
  disconnectTimer = window.setTimeout(() => {
    if (subscriberCount !== 0 || client !== pusherInstance) return;
    client.disconnect();
    pusherInstance = null;
    disconnectTimer = null;
  }, 100);
}
