import User from '../models/User.js'
import DocumentRead from '../models/DocumentRead.js'
import { updateStreak } from '../utils/streakHelper.js'

export async function recordRead(req, res) {
  const auth0Id = req.auth.payload.sub
  const { documentId } = req.params
  const { documentTitle, documentCategory } = req.body

  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const result = await DocumentRead.findOneAndUpdate(
    { userId: user._id, documentId: Number(documentId) },
    {
      $setOnInsert: {
        userId: user._id,
        documentId: Number(documentId),
        documentTitle,
        documentCategory,
        readAt: new Date(),
      },
    },
    { upsert: true, new: true, rawResult: true }
  )

  // Only increment totalDocsRead on first read
  if (result.lastErrorObject?.upserted) {
    user.totalDocsRead += 1
    await user.save()
    await updateStreak(user)
  }

  res.status(result.lastErrorObject?.upserted ? 201 : 200).json(result.value)
}

export async function getReads(req, res) {
  const auth0Id = req.auth.payload.sub
  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const reads = await DocumentRead.find({ userId: user._id })
  res.json(reads)
}
