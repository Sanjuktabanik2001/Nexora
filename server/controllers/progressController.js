import User from '../models/User.js'
import TopicProgress from '../models/TopicProgress.js'
import { updateStreak } from '../utils/streakHelper.js'

export async function getTopicProgress(req, res) {
  const auth0Id = req.auth.payload.sub
  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const progress = await TopicProgress.find({ userId: user._id })
  res.json(progress)
}

export async function startTopic(req, res) {
  const auth0Id = req.auth.payload.sub
  const { topicId } = req.params
  const { totalLessons, topicTitle, topicCategory } = req.body

  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const progress = await TopicProgress.findOneAndUpdate(
    { userId: user._id, topicId: Number(topicId) },
    {
      $setOnInsert: {
        userId: user._id,
        topicId: Number(topicId),
        completedLessons: 0,
        progressPct: 0,
      },
      $set: {
        status: 'in_progress',
        lastStudied: new Date(),
        totalLessons,
        topicTitle,
        topicCategory,
      },
    },
    { upsert: true, new: true }
  )

  res.json(progress)
}

export async function completeLesson(req, res) {
  const auth0Id = req.auth.payload.sub
  const { topicId } = req.params

  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  let progress = await TopicProgress.findOne({ userId: user._id, topicId: Number(topicId) })
  if (!progress) return res.status(404).json({ error: 'Topic progress not found. Call /start first.' })

  if (progress.completedLessons < progress.totalLessons) {
    progress.completedLessons += 1
  }

  progress.progressPct = Math.round((progress.completedLessons / progress.totalLessons) * 100)
  progress.lastStudied = new Date()

  if (progress.progressPct >= 100) {
    progress.status = 'completed'
    user.totalTopicsDone += 1
    // Add topic duration to hoursLearned (caller can pass durationMinutes)
    const durationMinutes = req.body?.durationMinutes || 0
    user.totalHoursLearned += durationMinutes / 60
    await user.save()
  } else {
    progress.status = 'in_progress'
  }

  await progress.save()
  await updateStreak(user)

  res.json(progress)
}
