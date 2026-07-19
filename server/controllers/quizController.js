import User from '../models/User.js'
import QuizResult from '../models/QuizResult.js'
import { updateStreak } from '../utils/streakHelper.js'
import { updateQuizStats } from '../utils/statsHelper.js'

export async function saveResult(req, res) {
  const auth0Id = req.auth.payload.sub
  const { quizId } = req.params
  const { quizTitle, quizCategory, score, total, answers, timeTaken } = req.body

  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const percentage = Math.round((score / total) * 100)

  const result = await QuizResult.create({
    userId: user._id,
    quizId: Number(quizId),
    quizTitle,
    quizCategory,
    score,
    total,
    percentage,
    answers: answers || [],
    timeTaken: timeTaken || null,
  })

  await updateQuizStats(user)
  await updateStreak(user)

  res.status(201).json(result)
}

export async function getResults(req, res) {
  const auth0Id = req.auth.payload.sub
  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const results = await QuizResult.find({ userId: user._id }).sort({ completedAt: -1 })
  res.json(results)
}

export async function getBestResult(req, res) {
  const auth0Id = req.auth.payload.sub
  const { quizId } = req.params

  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const best = await QuizResult.findOne({ userId: user._id, quizId: Number(quizId) })
    .sort({ percentage: -1 })

  res.json(best || null)
}
