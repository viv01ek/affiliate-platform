import { Router } from 'express'
import { create, mine } from './affiliate.controller.js'
import { requireAuth } from '../../middleware/requireAuth.js'

const router = Router()

router.post('/links', requireAuth, create)
router.get('/links', requireAuth, mine)

export default router
