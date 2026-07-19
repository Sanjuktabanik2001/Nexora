import User from '../models/User.js'
import FlashcardSession from '../models/FlashcardSession.js'
import { updateStreak } from '../utils/streakHelper.js'

export async function saveSession(req, res) {
  const auth0Id = req.auth.payload.sub
  const { deckId } = req.params
  const { deckTitle, deckCategory, knownCount, againCount, totalCards } = req.body

  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const scorePercentage = Math.round((knownCount / totalCards) * 100)

  const session = await FlashcardSession.create({
    userId: user._id,
    deckId: Number(deckId),
    deckTitle,
    deckCategory,
    knownCount,
    againCount,
    totalCards,
    scorePercentage,
  })

  user.totalCardsReviewed += totalCards
  await user.save()
  await updateStreak(user)

  res.status(201).json(session)
}

export async function getSessions(req, res) {
  const auth0Id = req.auth.payload.sub
  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const sessions = await FlashcardSession.find({ userId: user._id }).sort({ completedAt: -1 })
  res.json(sessions)
}
