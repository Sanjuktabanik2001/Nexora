import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema({
  q:       { type: String, required: true },
  options: [{ type: String }],
  correct: { type: Number, required: true },
}, { _id: false })

const quizContentSchema = new mongoose.Schema({
  quizId:      { type: Number, required: true, unique: true, index: true },
  icon:        { type: String, default: '' },
  title:       { type: String, required: true },
  category:    { type: String, required: true },
  desc:        { type: String, default: '' },
  duration:    { type: String, default: '' },
  questions:   [questionSchema],
  isPublished: { type: Boolean, default: true },
  source:      { type: String, default: 'seed' },
}, { timestamps: true })

export default mongoose.model('QuizContent', quizContentSchema)
