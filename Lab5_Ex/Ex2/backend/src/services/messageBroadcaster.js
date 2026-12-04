export async function startMessageBroadcaster({ Message, mongoose, pusher, logger = console }) {
  const hello = await mongoose.connection.db.admin().command({ hello: 1 })
  if (!hello.setName && hello.msg !== 'isdbgrid') {
    throw new Error('MongoDB Change Streams require a replica set or sharded cluster.')
  }

  const stream = Message.watch([{ $match: { operationType: 'insert' } }], {
    fullDocument: 'default',
  })
  let closed = false

  stream.on('change', async (change) => {
    const message = change.fullDocument
    if (!message) return
    try {
      const payload = typeof message.toObject === 'function' ? message.toObject() : message
      await pusher.trigger(`private-room-${payload.roomId}`, 'chat-message', {
        ...payload,
        _id: String(payload._id),
      })
    } catch (error) {
      logger.error('Could not broadcast a chat message.', error)
    }
  })
  stream.on('error', (error) => logger.error('MongoDB message stream failed.', error))

  return async function stopMessageBroadcaster() {
    if (closed) return
    closed = true
    await stream.close()
  }
}
