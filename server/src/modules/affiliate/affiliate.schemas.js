import { z } from 'zod'

export const createLinkSchema = z
  .object({
    productId: z.string().trim().min(1).optional(),
    url: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Boolean(data.productId) !== Boolean(data.url), {
    message: 'Provide either a product or a URL',
  })
