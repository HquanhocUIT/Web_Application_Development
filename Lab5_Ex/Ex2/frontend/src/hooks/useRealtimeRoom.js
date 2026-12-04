import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Pusher from 'pusher-js'
import { connectRealtimeRoom, mergeMessages } from '../realtime/realtimeRoom.js'

async function fetchRoomHistory(roomId, user) {
  const token = await user.getIdToken()
  const response = await fetch(`/api/v1/rooms/${encodeURIComponent(roomId)}/messages`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error('Could not load room history.')
  return response.json()
}

export function useRealtimeRoom(roomId, user) {
  const [messages, setMessages] = useState([])
  const [status, setStatus] = useState('disconnected')
  const [error, setError] = useState('')
  const userRef = useRef(user)

  useLayoutEffect(() => {
    userRef.current = user
  }, [user])

  useEffect(() => {
    if (!roomId || !userRef.current) {
      setStatus('disconnected')
      return undefined
    }

    let active = true
    setMessages([])
    setError('')
    if (!import.meta.env.VITE_PUSHER_KEY || !import.meta.env.VITE_PUSHER_CLUSTER) {
      fetchRoomHistory(roomId, userRef.current)
        .then((history) => { if (active) setMessages((current) => mergeMessages(current, history)) })
        .catch((requestError) => { if (active) setError(requestError.message) })
      return () => { active = false }
    }
    setStatus('connecting')

    const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
      channelAuthorization: {
        transport: 'ajax',
        endpoint: '/api/v1/pusher/auth',
        customHandler: async ({ socketId, channelName }, callback) => {
          try {
            const token = await userRef.current.getIdToken()
            const response = await fetch('/api/v1/pusher/auth', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/x-www-form-urlencoded',
              },
              body: new URLSearchParams({ socket_id: socketId, channel_name: channelName }),
            })
            const result = await response.json()
            if (!response.ok) throw new Error(result.error ?? 'Room authorization failed.')
            callback(null, result)
          } catch (requestError) {
            callback(requestError, null)
          }
        },
      },
    })

    const cleanup = connectRealtimeRoom({
      client: pusher,
      roomId,
      onMessage: (message) => setMessages((current) => mergeMessages(current, [message])),
      onHistory: (history) => setMessages((current) => mergeMessages(current, history)),
      loadHistory: () => fetchRoomHistory(roomId, userRef.current),
      onStatus: (nextStatus) => { if (active) setStatus(nextStatus) },
      onError: (requestError) => { if (active) setError(requestError.message) },
    })

    return () => {
      active = false
      cleanup()
    }
  }, [roomId])

  function addMessage(message) {
    setMessages((current) => mergeMessages(current, [message]))
  }

  return { messages, status, error, addMessage }
}
