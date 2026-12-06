import { Message } from '../models/Message.js';

function toRealtimeMessage(message, roomSlug) {
  return {
    _id: String(message._id),
    roomId: roomSlug,
    text: message.text,
    senderName: message.senderName,
    senderUid: message.senderUid,
    createdAt: message.createdAt,
  };
}

export function startRoomMessageChangeStream(rooms, pusher) {
  const slugByRoomId = new Map(rooms.map((room) => [String(room._id), room.slug]));
  const roomIds = rooms.map((room) => room._id);
  const stream = Message.watch(
    [{ $match: { operationType: 'insert', 'fullDocument.roomId': { $in: roomIds } } }],
    { fullDocument: 'updateLookup' },
  );

  async function publishMessage(message, roomSlug) {
    try {
      await pusher.trigger(`private-room-${roomSlug}`, 'new-message', toRealtimeMessage(message, roomSlug));
    } catch (error) {
      console.error('Pusher publish failed:', error.message);
    }
  }

  stream.on('change', (change) => {
    const message = change.fullDocument;
    const roomSlug = message && slugByRoomId.get(String(message.roomId));
    if (!roomSlug) return;
    void publishMessage(message, roomSlug);
  });

  stream.on('error', (error) => {
    console.error('MongoDB message Change Stream failed:', error.message);
  });

  return stream;
}
