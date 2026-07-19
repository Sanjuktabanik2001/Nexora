import mongoose from 'mongoose'

const topicProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topicId: { type: Number, required: true },
  topicTitle: { type: String, required: true },
  topicCategory: { type: String, required: true },
  completedLessons: { type: Number, default: 0 },
  totalLessons: { type: Number, required: true },
  progressPct: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started',
  },
  lastStudied: { type: Date, default: null },
}, { timestamps: true })

topicProgressSchema.index({ userId: 1, topicId: 1 }, { unique: true })

export default mongoose.model('TopicProgress', topicProgressSchema)
