import { Router } from 'express'
import { saveSession, getSessions } from '../controllers/flashcardController.js'
import { getDecks, getDeck } from '../controllers/flashcardContentController.js'

const router = Router()

router.get('/', getDecks)
router.get('/sessions', getSessions)
router.get('/:id', getDeck)
router.post('/:deckId/session', saveSession)

export default router
