import User from '../models/User.js'
import TopicProgress from '../models/TopicProgress.js'
import QuizResult from '../models/QuizResult.js'
import FlashcardSession from '../models/FlashcardSession.js'
import DocumentRead from '../models/DocumentRead.js'

export async function getDashboard(req, res) {
  const auth0Id = req.auth.payload.sub
  const user = await User.findOne({ auth0Id })
  if (!user) return res.status(404).json({ error: 'User not found' })

  // Topic progress per category
  const topicProgressDocs = await TopicProgress.find({ userId: user._id })
  const categoryMap = {}
  for (const tp of topicProgressDocs) {
    const cat = tp.topicCategory
    if (!categoryMap[cat]) categoryMap[cat] = { total: 0, count: 0 }
    categoryMap[cat].total += tp.progressPct
    categoryMap[cat].count += 1
  }
  const topicProgress = Object.entries(categoryMap).map(([category, { total, count }]) => ({
    category,
    avgProgress: Math.round(total / count),
  }))

  // Recent activity: fetch last 3 from each type, merge-sort, take 10
  const [recentQuizzes, recentFlashcards, recentDocs, recentTopics] = await Promise.all([
    QuizResult.find({ userId: user._id }).sort({ completedAt: -1 }).limit(3),
    FlashcardSession.find({ userId: user._id }).sort({ completedAt: -1 }).limit(3),
    DocumentRead.find({ userId: user._id }).sort({ readAt: -1 }).limit(3),
    TopicProgress.find({ userId: user._id, status: { $ne: 'not_started' } }).sort({ lastStudied: -1 }).limit(3),
  ])

  const activity = [
    ...recentQuizzes.map(q => ({
      text: `Completed quiz: ${q.quizTitle} — ${q.percentage}%`,
      time: q.completedAt,
      color: 'accent',
    })),
    ...recentFlashcards.map(f => ({
      text: `Reviewed flashcards: ${f.deckTitle} — ${f.scorePercentage}% known`,
      time: f.completedAt,
      color: 'success',
    })),
    ...recentDocs.map(d => ({
      text: `Read document: ${d.documentTitle}`,
      time: d.readAt,
      color: 'warning',
    })),
    ...recentTopics.map(t => ({
      text: `Studied topic: ${t.topicTitle} — ${t.progressPct}%`,
      time: t.lastStudied,
      color: 'info',
    })),
  ]
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 10)

  res.json({
    stats: {
      streak: user.currentStreak,
      completed: user.totalTopicsDone,
      avgScore: user.avgQuizScore,
      hoursLearned: Math.round(user.totalHoursLearned * 10) / 10,
    },
    topicProgress,
    recentActivity: activity,
  })
}
