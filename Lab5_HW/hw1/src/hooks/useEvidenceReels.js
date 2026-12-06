import { useEffect, useMemo, useState } from 'react';
import { filterEvidence } from '../lib/filterEvidence.js';

function getVoterId() {
  const key = 'vanta-anonymous-voter-id';
  const saved = window.localStorage.getItem(key);
  if (saved) return saved;
  const voterId = window.crypto.randomUUID();
  window.localStorage.setItem(key, voterId);
  return voterId;
}

function useEvidenceReels() {
  const [reels, setReels] = useState([]);
  const [playerFilter, setPlayerFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [endorseError, setEndorseError] = useState('');
  const [endorsePending, setEndorsePending] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  const filteredReels = useMemo(
    () => filterEvidence(reels, playerFilter, stageFilter),
    [reels, playerFilter, stageFilter],
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ player: playerFilter, stage: stageFilter });

    async function loadReels() {
      setLoading(true);
      setLoadError('');
      try {
        const response = await fetch(`/api/v2/reels?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Evidence request failed (${response.status}).`);
        const records = await response.json();
        if (!controller.signal.aborted) setReels(records);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setLoadError('Evidence could not be loaded. Check the API and database, then retry.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadReels();
    return () => controller.abort();
  }, [playerFilter, stageFilter, reloadToken]);

  async function endorse(reelId) {
    setEndorsePending(true);
    setEndorseError('');
    try {
      const response = await fetch(`/api/v2/reels/${encodeURIComponent(reelId)}/endorse`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ voterId: getVoterId() }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Endorsement failed.');
      setReels((current) => current.map((reel) => reel._id === payload._id ? payload : reel));
    } catch (requestError) {
      setEndorseError(requestError.message || 'Endorsement failed. Please try again.');
    } finally {
      setEndorsePending(false);
    }
  }

  return {
    reels,
    filteredReels,
    playerFilter,
    stageFilter,
    setPlayerFilter,
    setStageFilter,
    loading,
    loadError,
    endorseError,
    retry: () => setReloadToken((value) => value + 1),
    endorsePending,
    endorse,
  };
}

export { useEvidenceReels };
