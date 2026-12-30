import { Router } from 'express'
import { wallet } from './wallet.controller.js'
import { requireAuth } from '../../middleware/requireAuth.js'

const router = Router()

router.get('/', requireAuth, wallet)

export default router
