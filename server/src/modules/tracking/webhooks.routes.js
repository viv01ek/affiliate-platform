import crypto from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { AppError } from '../../utils/AppError.js'
import { recordPurchase, updateCommissionStatus } from '../wallet/wallet.service.js'

const PROVIDER_SLUG = 'test-provider'

const money = z.number().nonnegative().max(1000000)
const orderId = z.string().trim().min(1).max(100)

const eventSchema = z.discriminatedUnion('event', [
  z.object({
    event: z.literal('purchase'),
    subid: z.string().trim().min(1),
    orderId,
    saleAmount: money,
    commission: money,
    currency: z.string().trim().toUpperCase().length(3),
  }),
  z.object({ event: z.literal('confirmed'), orderId }),
  z.object({ event: z.literal('reversed'), orderId }),
])

function checkSecret(req) {
  const expected = process.env.TEST_PROVIDER_WEBHOOK_SECRET
  if (!expected) throw new AppError('Webhook is not configured', 503)

  const given = Buffer.from(req.get('x-webhook-secret') || '')
  const wanted = Buffer.from(expected)
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) {
    throw new AppError('Invalid webhook secret', 401)
  }
}

const router = Router()

router.post('/test-provider', async (req, res) => {
  checkSecret(req)
  const event = eventSchema.parse(req.body)

  if (event.event === 'purchase') {
    const result = await recordPurchase({
      providerSlug: PROVIDER_SLUG,
      subid: event.subid,
      orderId: event.orderId,
      saleMinor: Math.round(event.saleAmount * 100),
      commissionMinor: Math.round(event.commission * 100),
      currency: event.currency,
    })
    return res.status(result.duplicate ? 200 : 201).json({ ok: true, duplicate: result.duplicate })
  }

  const target = event.event === 'confirmed' ? 'CONFIRMED' : 'REVERSED'
  const result = await updateCommissionStatus(PROVIDER_SLUG, event.orderId, target)
  res.json({ ok: true, changed: result.changed, status: target })
})

export default router
