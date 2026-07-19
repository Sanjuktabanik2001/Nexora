import mongoose from 'mongoose'

const documentReadSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  documentId: { type: Number, required: true },
  documentTitle: { type: String, required: true },
  documentCategory: { type: String, required: true },
  readAt: { type: Date, default: Date.now },
}, { timestamps: true })

documentReadSchema.index({ userId: 1, documentId: 1 }, { unique: true })

export default mongoose.model('DocumentRead', documentReadSchema)
