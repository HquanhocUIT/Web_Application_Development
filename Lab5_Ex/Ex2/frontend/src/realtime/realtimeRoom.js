export function mergeMessages(currentMessages, incomingMessages) {
  const byId = new Map(currentMessages.map((message) => [String(message._id), message]))

  for (const message of incomingMessages) {
    if (message?._id) byId.set(String(message._id), message)
  }

  return [...byId.values()].sort((left, right) => (
    new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
  ))
}

export function connectRealtimeRoom({
  client,
  roomId,
  onMessage,
  onHistory,
  loadHistory,
  onStatus,
  onError,
}) {
  const channelName = `private-room-${roomId}`
  const channel = client.subscribe(channelName)
  let active = true

  const handleMessage = (message) => {
    if (active) onMessage(message)
  }
  const handleSubscribed = async () => {
    if (!active) return
    onStatus('connected')
    try {
      const history = await loadHistory()
      if (active) onHistory(history)
    } catch (error) {
      if (active) onError(error)
    }
  }
  const handleSubscriptionError = () => {
    if (active) {
      onStatus('error')
      onError(new Error('You do not have access to this room.'))
    }
  }

  channel.bind('chat-message', handleMessage)
  channel.bind('pusher:subscription_succeeded', handleSubscribed)
  channel.bind('pusher:subscription_error', handleSubscriptionError)
  onStatus('connecting')

  return () => {
    if (!active) return
    active = false
    channel.unbind('chat-message', handleMessage)
    channel.unbind('pusher:subscription_succeeded', handleSubscribed)
    channel.unbind('pusher:subscription_error', handleSubscriptionError)
    client.unsubscribe(channelName)
    client.disconnect()
  }
}
