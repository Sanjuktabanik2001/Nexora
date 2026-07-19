import mongoose from 'mongoose'

const quizResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quizId: { type: Number, required: true },
  quizTitle: { type: String, required: true },
  quizCategory: { type: String, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  percentage: { type: Number, required: true },
  answers: [{
    questionIndex: Number,
    selectedOption: Number,
    isCorrect: Boolean,
  }],
  timeTaken: { type: Number, default: null },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true })

quizResultSchema.index({ userId: 1, completedAt: -1 })

export default mongoose.model('QuizResult', quizResultSchema)
