export function normalizeLegacyEndorsements(value) {
  if (typeof value !== 'number' && typeof value !== 'string') {
    return 0
  }

  const parsed = typeof value === 'string' && value.trim() === '' ? Number.NaN : Number(value)

  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0
  }

  return Math.trunc(parsed)
}

export async function migrateLegacyEndorsements(collection) {
  const documents = await collection.find({
    $or: [
      { likes: { $exists: true } },
      { endorsements: { $exists: false } },
    ],
  }).project({ _id: 1, endorsements: 1, likes: 1 }).toArray()

  if (documents.length === 0) {
    return 0
  }

  const result = await collection.bulkWrite(documents.map((document) => ({
    updateOne: {
      filter: { _id: document._id },
      update: {
        $set: {
          endorsements: normalizeLegacyEndorsements(document.endorsements ?? document.likes),
        },
        $unset: { likes: '' },
      },
    },
  })))

  return result.modifiedCount
}
