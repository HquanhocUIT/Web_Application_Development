import 'dotenv/config'
import mongoose from 'mongoose'
import Reel from '../models/Reel.js'

const SEED_REELS = [
  {
    title: 'A slower kind of morning',
    creator: 'Mira Chen',
    handle: '@mirasees',
    description: 'A small moment of color and calm to begin the day.',
    category: 'SLOW LIVING',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    accent: 'coral',
    endorsements: 1284,
  },
  {
    title: 'Blue hour, just before the city wakes',
    creator: 'Theo Park',
    handle: '@theopark',
    description: 'A quiet pause before the streets find their rhythm.',
    category: 'CITY NOTES',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    accent: 'blue',
    endorsements: 936,
  },
  {
    title: 'Chasing the last light of summer',
    creator: 'Nia Sol',
    handle: '@nias.collection',
    description: 'A frame from the in-between. Take a breath and stay a while.',
    category: 'OUTSIDE',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    accent: 'lime',
    endorsements: 2107,
  },
]

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is required to seed reels.')
}

try {
  await mongoose.connect(process.env.MONGODB_URI)
  const operations = SEED_REELS.map((reel) => ({
    updateOne: {
      filter: { title: reel.title, creator: reel.creator },
      update: { $setOnInsert: reel },
      upsert: true,
    },
  }))
  const result = await Reel.bulkWrite(operations)
  console.info(`Seeded ${result.upsertedCount} new reel(s).`)
} catch (error) {
  console.error('Failed to seed reels.', error)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
