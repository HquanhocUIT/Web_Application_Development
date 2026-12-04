export function createDatabaseConnection(mongooseClient) {
  return async function connectDatabase(uri) {
    if (!uri) {
      throw new Error('MONGODB_URI is required to start the API.')
    }

    await mongooseClient.connect(uri)
  }
}
