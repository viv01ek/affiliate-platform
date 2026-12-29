import { z } from 'zod'

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, 'Username must be 3-20 characters: letters, numbers or underscore'),
  bio: z.string().trim().max(160, 'Bio can be at most 160 characters'),
})
