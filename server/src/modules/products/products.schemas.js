import { z } from 'zod'

const httpUrl = z.url({ protocol: /^https?$/ })

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().toLowerCase().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
})

export const createProductSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().max(2000).optional(),
  imageUrl: httpUrl.optional(),
  price: z.number().nonnegative().optional(),
  currency: z.string().trim().toUpperCase().length(3).optional(),
  externalUrl: httpUrl,
  providerSlug: z.string().trim().toLowerCase().min(1),
  categorySlug: z.string().trim().toLowerCase().optional(),
  status: z.enum(['ACTIVE', 'HIDDEN']).optional(),
})

export const updateProductSchema = createProductSchema.partial()
