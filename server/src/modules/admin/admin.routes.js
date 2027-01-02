import { Router } from 'express'
import { stats, products, providers, users, changeRole } from './admin.controller.js'
import { requireAuth } from '../../middleware/requireAuth.js'
import { requireAdmin } from '../../middleware/requireAdmin.js'

const router = Router()

// Every route in this file is admin-only
router.use(requireAuth, requireAdmin)

router.get('/stats', stats)
router.get('/products', products)
router.get('/providers', providers)
router.get('/users', users)
router.patch('/users/:id/role', changeRole)

export default router
