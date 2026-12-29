import { Router } from 'express'
import { updateMe, getProfile } from './users.controller.js'
import { requireAuth } from '../../middleware/requireAuth.js'

const router = Router()

router.patch('/me', requireAuth, updateMe)
router.get('/:username', getProfile)

export default router
