import { Router } from 'express'
import { prisma } from '../../config/prisma.js'

const router = Router()

router.get('/:code', async (req, res) => {
  const link = await prisma.affiliateLink.findUnique({ where: { code: req.params.code } })
  if (!link) return res.status(404).send('Link not found')

  res.redirect(302, link.destinationUrl)
})

export default router
