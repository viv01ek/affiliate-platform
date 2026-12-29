import { Router } from 'express'
import { activity } from './tracking.controller.js'
import { requireAuth } from '../../middleware/requireAuth.js'

const router = Router()

router.get('/activity', requireAuth, activity)

export default router
