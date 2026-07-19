import { Router } from 'express'
import { saveResult, getResults, getBestResult } from '../controllers/quizController.js'
import { getQuizzes, getQuiz } from '../controllers/quizContentController.js'

const router = Router()

router.get('/', getQuizzes)
router.get('/results', getResults)
router.get('/:quizId/best', getBestResult)
router.get('/:id', getQuiz)
router.post('/:quizId/result', saveResult)

export default router
