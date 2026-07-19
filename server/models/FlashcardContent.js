import mongoose from 'mongoose'

const cardSchema = new mongoose.Schema({
  front: { type: String, required: true },
  back:  { type: String, required: true },
}, { _id: false })

const flashcardContentSchema = new mongoose.Schema({
  deckId:      { type: Number, required: true, unique: true, index: true },
  category:    { type: String, required: true },
  icon:        { type: String, default: '' },
  title:       { type: String, required: true },
  cards:       [cardSchema],
  isPublished: { type: Boolean, default: true },
  source:      { type: String, default: 'seed' },
}, { timestamps: true })

flashcardContentSchema.virtual('cardCount').get(function () {
  return this.cards.length
})

export default mongoose.model('FlashcardContent', flashcardContentSchema)
