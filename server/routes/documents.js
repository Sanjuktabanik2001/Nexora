import { Router } from 'express'
import { recordRead, getReads } from '../controllers/documentController.js'
import { getDocuments, getDocument } from '../controllers/documentContentController.js'

const router = Router()

router.get('/', getDocuments)
router.get('/reads', getReads)
router.get('/:id', getDocument)
router.post('/:documentId/read', recordRead)

export default router
