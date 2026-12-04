import mongoose from 'mongoose'

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required to start the API.')
  }

  await mongoose.connect(uri)
}
