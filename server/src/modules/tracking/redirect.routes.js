import { Router } from 'express'
import { prisma } from '../../config/prisma.js'
import { recordClick } from './tracking.service.js'

const router = Router()

router.get('/:code', async (req, res) => {
  const link = await prisma.affiliateLink.findUnique({ where: { code: req.params.code } })
  if (!link) return res.status(404).send('Link not found')

  recordClick(link.id, req)
  res.redirect(302, link.destinationUrl)
})

export default router
