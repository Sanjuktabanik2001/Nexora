import { Router } from 'express'
import { getTopicProgress, startTopic, completeLesson } from '../controllers/progressController.js'

const router = Router()

router.get('/topics', getTopicProgress)
router.post('/topics/:topicId/start', startTopic)
router.post('/topics/:topicId/lesson', completeLesson)

export default router
