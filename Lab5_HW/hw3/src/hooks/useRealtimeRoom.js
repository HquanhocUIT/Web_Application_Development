import { useCallback, useEffect, useRef, useState } from 'react';
import { acquirePusherClient, releasePusherClient } from '../lib/pusherClient.js';
import { getFirebaseIdToken } from '../lib/firebase.js';
import { useAuthState } from '../state/AuthContext.jsx';

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const hasPusherConfig = Boolean(import.meta.env.VITE_PUSHER_KEY && import.meta.env.VITE_PUSHER_CLUSTER);

function mergeMessages(current, incoming) {
  const byId = new Map(current.map((message) => [message._id, message]));
  for (const message of incoming) {
    if (message?._id) byId.set(message._id, message);
  }
  return [...byId.values()].sort((left, right) => {
    const timeDifference = Date.parse(left.createdAt) - Date.parse(right.createdAt);
    return timeDifference || left._id.localeCompare(right._id);
  });
}

function initialRoomState(roomId) {
  return {
    roomId,
    messages: [],
    historyStatus: 'loading',
    realtimeStatus: hasPusherConfig ? 'connecting' : 'not-configured',
    isSending: false,
    error: '',
  };
}

export function useRealtimeRoom(roomId) {
  const { user } = useAuthState();
  const [roomState, setRoomState] = useState(() => initialRoomState(roomId));
  const messagesRef = useRef([]);
  const activeRoomRef = useRef(roomId);
  const sendControllerRef = useRef(null);

  useEffect(() => {
    const historyController = new AbortController();
    let disposed = false;
    let pusherClient = null;
    let roomChannel = null;
    let onNewMessage;
    let onConnectionChange;

    activeRoomRef.current = roomId;
    messagesRef.current = [];
    setRoomState(initialRoomState(roomId));

    if (!user) {
      setRoomState({ ...initialRoomState(roomId), historyStatus: 'signed-out', realtimeStatus: 'signed-out' });
      return () => {
        disposed = true;
        activeRoomRef.current = null;
        historyController.abort();
      };
    }

    function updateRoom(patch) {
      if (disposed || activeRoomRef.current !== roomId) return;
      setRoomState((current) => ({ ...initialRoomState(roomId), ...(current.roomId === roomId ? current : {}), ...patch }));
    }

    function receiveMessages(messages) {
      if (disposed || activeRoomRef.current !== roomId) return;
      messagesRef.current = mergeMessages(messagesRef.current, messages);
      updateRoom({ messages: messagesRef.current });
    }

    async function loadHistory() {
      try {
        const token = await getFirebaseIdToken();
        const response = await fetch(`${apiBase}/api/rooms/${encodeURIComponent(roomId)}/messages`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: historyController.signal,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? 'Could not load room messages.');
        if (result.roomId !== roomId || !Array.isArray(result.messages)) throw new Error('The server returned an invalid room history.');
        receiveMessages(result.messages);
        updateRoom({ historyStatus: 'ready', error: '' });
      } catch (error) {
        if (error.name === 'AbortError') return;
        updateRoom({ historyStatus: 'error', error: error.message });
      }
    }

    async function connectRealtime() {
      if (!hasPusherConfig) return;
      try {
        pusherClient = await acquirePusherClient();
        if (!pusherClient) return;
        if (disposed) { releasePusherClient(pusherClient); return; }

        const channelName = `private-room-${roomId}`;
        roomChannel = pusherClient.subscribe(channelName);
        onNewMessage = (message) => {
          if (message?.roomId === roomId) receiveMessages([message]);
        };
        onConnectionChange = ({ current }) => updateRoom({ realtimeStatus: current });

        roomChannel.bind('new-message', onNewMessage);
        pusherClient.connection.bind('state_change', onConnectionChange);
        updateRoom({ realtimeStatus: pusherClient.connection.state });
      } catch (error) {
        updateRoom({ realtimeStatus: 'unavailable', error: error.message });
      }
    }

    void loadHistory();
    void connectRealtime();

    return () => {
      disposed = true;
      if (activeRoomRef.current === roomId) activeRoomRef.current = null;
      historyController.abort();
      sendControllerRef.current?.abort();
      if (roomChannel && onNewMessage) roomChannel.unbind('new-message', onNewMessage);
      if (pusherClient && onConnectionChange) pusherClient.connection.unbind('state_change', onConnectionChange);
      if (roomChannel && pusherClient) pusherClient.unsubscribe(`private-room-${roomId}`);
      if (pusherClient) releasePusherClient(pusherClient);
    };
  }, [roomId, user?.uid]);

  const sendMessage = useCallback(async (rawText) => {
    const text = rawText.trim();
    if (!user || !text || text.length > 1000) return false;

    const controller = new AbortController();
    sendControllerRef.current = controller;
    setRoomState((current) => current.roomId === roomId
      ? { ...current, isSending: true, error: '' }
      : current);

    try {
      const token = await getFirebaseIdToken();
      const response = await fetch(`${apiBase}/api/rooms/${encodeURIComponent(roomId)}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Could not send this message.');
      if (result.message?.roomId !== roomId || !result.message?._id) throw new Error('The server returned an invalid message.');

      if (activeRoomRef.current === roomId) {
        messagesRef.current = mergeMessages(messagesRef.current, [result.message]);
        setRoomState((current) => current.roomId === roomId
          ? { ...current, messages: messagesRef.current, isSending: false, error: '' }
          : current);
      }
      return true;
    } catch (error) {
      if (error.name !== 'AbortError' && activeRoomRef.current === roomId) {
        setRoomState((current) => current.roomId === roomId
          ? { ...current, isSending: false, error: error.message }
          : current);
      }
      return false;
    } finally {
      if (sendControllerRef.current === controller) sendControllerRef.current = null;
    }
  }, [roomId, user?.uid]);

  const currentRoomState = roomState.roomId === roomId ? roomState : initialRoomState(roomId);
  return { ...currentRoomState, sendMessage };
}
