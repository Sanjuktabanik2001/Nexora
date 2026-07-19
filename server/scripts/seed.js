import 'dotenv/config'
import mongoose from 'mongoose'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { resolve, dirname } from 'path'
import TopicContent from '../models/TopicContent.js'
import QuizContent from '../models/QuizContent.js'
import FlashcardContent from '../models/FlashcardContent.js'
import DocumentContent from '../models/DocumentContent.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dataDir = resolve(__dirname, '../../src/data')

function readJSON(filename) {
  return JSON.parse(readFileSync(resolve(dataDir, filename), 'utf8'))
}

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/nexora'
  await mongoose.connect(uri)
  console.log('Connected to MongoDB')

  // Topics
  const topics = readJSON('topics.json')
  for (const t of topics) {
    await TopicContent.updateOne(
      { topicId: t.id },
      { $set: { topicId: t.id, category: t.category, icon: t.icon, title: t.title, desc: t.desc, duration: t.duration, totalLessons: t.lessons } },
      { upsert: true }
    )
  }
  console.log(`✓ Seeded ${topics.length} topics`)

  // Quizzes
  const quizzes = readJSON('quizzes.json')
  for (const q of quizzes) {
    await QuizContent.updateOne(
      { quizId: q.id },
      { $set: { quizId: q.id, icon: q.icon, title: q.title, category: q.category, desc: q.desc, duration: q.duration, questions: q.questions } },
      { upsert: true }
    )
  }
  console.log(`✓ Seeded ${quizzes.length} quizzes`)

  // Flashcard decks
  const flashcards = readJSON('flashcards.json')
  for (const d of flashcards) {
    await FlashcardContent.updateOne(
      { deckId: d.id },
      { $set: { deckId: d.id, category: d.category, icon: d.icon, title: d.title, cards: d.cards } },
      { upsert: true }
    )
  }
  console.log(`✓ Seeded ${flashcards.length} flashcard decks`)

  // Documents
  const documents = readJSON('documents.json')
  for (const doc of documents) {
    await DocumentContent.updateOne(
      { documentId: doc.id },
      { $set: { documentId: doc.id, category: doc.category, icon: doc.icon, title: doc.title, desc: doc.desc, readTime: doc.readTime, type: doc.type, sections: doc.sections } },
      { upsert: true }
    )
  }
  console.log(`✓ Seeded ${documents.length} documents`)

  await mongoose.disconnect()
  console.log('Seeding complete.')
}

seed().catch(err => {
  console.error('Seed failed:', err)
  process.exit(1)
})
