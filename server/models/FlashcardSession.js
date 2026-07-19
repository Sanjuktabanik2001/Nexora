import mongoose from 'mongoose'

const flashcardSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  deckId: { type: Number, required: true },
  deckTitle: { type: String, required: true },
  deckCategory: { type: String, required: true },
  knownCount: { type: Number, required: true },
  againCount: { type: Number, required: true },
  totalCards: { type: Number, required: true },
  scorePercentage: { type: Number, required: true },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true })

flashcardSessionSchema.index({ userId: 1, completedAt: -1 })

export default mongoose.model('FlashcardSession', flashcardSessionSchema)
