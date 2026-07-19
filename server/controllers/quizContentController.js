import QuizContent from '../models/QuizContent.js'

export async function getQuizzes(req, res) {
  const quizzes = await QuizContent.find({ isPublished: true })
    .select('-questions -__v')
    .sort({ quizId: 1 })
  res.json(quizzes)
}

export async function getQuiz(req, res) {
  const quiz = await QuizContent.findOne({ quizId: Number(req.params.id), isPublished: true })
    .select('-__v')
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' })
  res.json(quiz)
}
