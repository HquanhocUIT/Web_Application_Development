import { useEffect, useState } from 'react';

function toDeadlineMs(deadline) {
  const timestamp = Date.parse(deadline ?? '');
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function getSlaRemainingMs(deadline, now = Date.now()) {
  const deadlineMs = toDeadlineMs(deadline);
  return deadlineMs === null ? null : Math.max(0, deadlineMs - now);
}

async function readServerDeadline(appealId, signal) {
  const response = await fetch(`/api/appeals/${encodeURIComponent(appealId)}`, { signal });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Could not refresh the SLA deadline.');

  const deadline = payload.appeal?.slaDeadline ?? payload.slaDeadline;
  if (!toDeadlineMs(deadline)) throw new Error('The server returned an invalid SLA deadline.');
  return deadline;
}

export default function useAppealSlaTimer(appeal) {
  const appealId = appeal?._id ?? appeal?.appealId ?? null;
  const [deadline, setDeadline] = useState(appeal?.slaDeadline ?? null);
  const [now, setNow] = useState(() => Date.now());
  const [syncStatus, setSyncStatus] = useState('idle');

  useEffect(() => {
    setDeadline(appeal?.slaDeadline ?? null);
    setNow(Date.now());
  }, [appeal?.slaDeadline, appealId]);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000);
    const controller = new AbortController();

    async function handleVisibilityChange() {
      if (document.visibilityState !== 'visible') return;

      setNow(Date.now());
      if (!appealId) return;

      setSyncStatus('syncing');
      try {
        const serverDeadline = await readServerDeadline(appealId, controller.signal);
        setDeadline(serverDeadline);
        setNow(Date.now());
        setSyncStatus('synced');
      } catch (error) {
        if (error.name !== 'AbortError') setSyncStatus('unavailable');
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      controller.abort();
    };
  }, [appealId]);

  const remainingMs = getSlaRemainingMs(deadline, now);
  const expired = remainingMs === 0;
  const totalSeconds = remainingMs === null ? null : Math.ceil(remainingMs / 1000);
  const days = totalSeconds === null ? 0 : Math.floor(totalSeconds / 86400);
  const hours = totalSeconds === null ? 0 : Math.floor((totalSeconds % 86400) / 3600);
  const minutes = totalSeconds === null ? 0 : Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds === null ? 0 : totalSeconds % 60;

  return {
    remainingMs,
    expired,
    isActive: remainingMs !== null,
    syncStatus,
    formattedTime: totalSeconds === null
      ? '--:--:--'
      : `${days > 0 ? `${days}d ` : ''}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
  };
}
