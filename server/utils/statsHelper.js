import QuizResult from '../models/QuizResult.js'

export async function updateQuizStats(user) {
  const results = await QuizResult.find({ userId: user._id })

  user.totalQuizzesTaken = results.length

  if (results.length > 0) {
    const total = results.reduce((sum, r) => sum + r.percentage, 0)
    user.avgQuizScore = Math.round(total / results.length)
    user.bestQuizScore = Math.max(...results.map((r) => r.percentage))
    user.mongodbPerfect = results.some((r) => r.quizCategory === 'mongodb' && r.percentage === 100)
  } else {
    user.avgQuizScore = 0
    user.bestQuizScore = 0
    user.mongodbPerfect = false
  }

  await user.save()
}
