import mongoose from 'mongoose'

const topicContentSchema = new mongoose.Schema({
  topicId:      { type: Number, required: true, unique: true, index: true },
  category:     { type: String, required: true },
  icon:         { type: String, default: '' },
  title:        { type: String, required: true },
  desc:         { type: String, default: '' },
  duration:     { type: String, default: '' },
  totalLessons: { type: Number, default: 0 },
  isPublished:  { type: Boolean, default: true },
  source:       { type: String, default: 'seed' },
}, { timestamps: true })

export default mongoose.model('TopicContent', topicContentSchema)
