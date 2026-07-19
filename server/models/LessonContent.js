import mongoose from 'mongoose'

const lessonContentSchema = new mongoose.Schema({
  lessonId:    { type: Number, required: true, unique: true, index: true },
  topicId:     { type: Number, required: true, index: true },
  order:       { type: Number, required: true },
  title:       { type: String, required: true },
  content:     { type: String, default: '' },
  keyPoints:   { type: [String], default: [] },
  duration:    { type: String, default: '5 min' },
  type:        { type: String, enum: ['concept', 'reading', 'exercise'], default: 'reading' },
  isPublished: { type: Boolean, default: true },
  source:      { type: String, default: 'seed' },
}, { timestamps: true })

lessonContentSchema.index({ topicId: 1, order: 1 })

export default mongoose.model('LessonContent', lessonContentSchema)
