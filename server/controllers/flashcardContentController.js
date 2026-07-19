import FlashcardContent from '../models/FlashcardContent.js'

export async function getDecks(req, res) {
  const decks = await FlashcardContent.find({ isPublished: true })
    .select('-__v')
    .sort({ deckId: 1 })
    .lean()
  res.json(decks.map(({ cards, ...rest }) => ({ ...rest, cardCount: cards.length })))
}

export async function getDeck(req, res) {
  const deck = await FlashcardContent.findOne({ deckId: Number(req.params.id), isPublished: true })
    .select('-__v')
  if (!deck) return res.status(404).json({ error: 'Deck not found' })
  res.json(deck)
}
