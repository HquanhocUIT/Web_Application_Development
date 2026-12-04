export function createEndorseReelHandler({ Reel, isValidId }) {
  return async function endorseReel(request, response, next) {
    const { id } = request.params

    if (!isValidId(id)) {
      return response.status(400).json({ error: 'Invalid reel ID' })
    }

    try {
      const updatedReel = await Reel.findByIdAndUpdate(
        id,
        { $inc: { endorsements: 1 } },
        { new: true, runValidators: true },
      )

      if (!updatedReel) {
        return response.status(404).json({ error: 'Reel not found' })
      }

      return response.json(updatedReel)
    } catch (error) {
      return next(error)
    }
  }
}
