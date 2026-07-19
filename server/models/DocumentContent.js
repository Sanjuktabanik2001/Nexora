import mongoose from 'mongoose'

const sectionSchema = new mongoose.Schema({
  heading: { type: String, required: true },
  content: { type: String, default: '' },
}, { _id: false })

const documentContentSchema = new mongoose.Schema({
  documentId:  { type: Number, required: true, unique: true, index: true },
  category:    { type: String, required: true },
  icon:        { type: String, default: '' },
  title:       { type: String, required: true },
  desc:        { type: String, default: '' },
  readTime:    { type: String, default: '' },
  type:        { type: String, default: 'Guide' },
  sections:    [sectionSchema],
  isPublished: { type: Boolean, default: true },
  source:      { type: String, default: 'seed' },
}, { timestamps: true })

export default mongoose.model('DocumentContent', documentContentSchema)
