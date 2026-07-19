import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  auth0Id: { type: String, required: true, unique: true, index: true },
  email: { type: String, default: '', unique: true, sparse: true },
  name: { type: String, default: '' },
  bio: { type: String, default: '' },
  picture: { type: String, default: '' },
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastActiveDate: { type: Date, default: null },
  totalTopicsDone: { type: Number, default: 0 },
  totalQuizzesTaken: { type: Number, default: 0 },
  totalCardsReviewed: { type: Number, default: 0 },
  totalDocsRead: { type: Number, default: 0 },
  avgQuizScore: { type: Number, default: 0 },
  bestQuizScore: { type: Number, default: 0 },
  mongodbPerfect: { type: Boolean, default: false },
  totalHoursLearned: { type: Number, default: 0 },
}, { timestamps: true })

export default mongoose.model('User', userSchema)
