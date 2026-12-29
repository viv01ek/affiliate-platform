import { Router } from 'express'
import { list, categories, getOne, create, update } from './products.controller.js'
import { requireAuth } from '../../middleware/requireAuth.js'
import { requireAdmin } from '../../middleware/requireAdmin.js'

const router = Router()

router.get('/', list)
router.get('/categories', categories)
router.get('/:id', getOne)

router.post('/', requireAuth, requireAdmin, create)
router.patch('/:id', requireAuth, requireAdmin, update)

export default router
