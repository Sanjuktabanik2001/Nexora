import { Router } from 'express'
import { getTopics, getTopic } from '../controllers/topicContentController.js'
import { getLessons, getLesson } from '../controllers/lessonContentController.js'

const router = Router()

router.get('/', getTopics)
router.get('/:id/lessons', getLessons)
router.get('/:id/lessons/:lessonId', getLesson)
router.get('/:id', getTopic)

export default router
