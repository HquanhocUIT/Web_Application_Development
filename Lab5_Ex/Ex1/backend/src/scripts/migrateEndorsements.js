import 'dotenv/config'
import mongoose from 'mongoose'
import { migrateLegacyEndorsements } from '../services/legacyEndorsements.js'
import Reel from '../models/Reel.js'

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is required to migrate legacy reels.')
}

try {
  await mongoose.connect(process.env.MONGODB_URI)
  const migratedCount = await migrateLegacyEndorsements(Reel.collection)
  console.info(`Migrated endorsements for ${migratedCount} reel(s).`)
} catch (error) {
  console.error('Failed to migrate legacy reel endorsements.', error)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
