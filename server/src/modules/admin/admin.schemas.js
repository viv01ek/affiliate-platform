import { z } from 'zod'

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
})

export const roleSchema = z.object({
  role: z.enum(['USER', 'ADMIN']),
})
