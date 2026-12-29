import { updateProfileSchema } from './users.schemas.js'
import { updateMyProfile, getPublicProfile } from './users.service.js'
import { publicUser } from '../auth/auth.service.js'

export async function updateMe(req, res) {
  const data = updateProfileSchema.parse(req.body)
  const profile = await updateMyProfile(req.user.id, data)
  res.json({ user: publicUser({ ...req.user, profile }) })
}

export async function getProfile(req, res) {
  const profile = await getPublicProfile(req.params.username.toLowerCase())
  res.json({ profile })
}
