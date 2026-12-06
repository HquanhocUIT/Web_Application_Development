import { Room } from '../models/Room.js';
import { roomCatalog } from '../constants/roomCatalog.js';

export async function ensureRooms() {
  return Promise.all(
    roomCatalog.map((room) =>
      Room.findOneAndUpdate({ slug: room.slug }, { $set: room }, { upsert: true, new: true, runValidators: true }),
    ),
  );
}
