import { createLinkSchema } from './affiliate.schemas.js'
import { createLink, listMyLinks } from './affiliate.service.js'

export async function create(req, res) {
  const data = createLinkSchema.parse(req.body)
  const { link, created } = await createLink(req.user, data)
  res.status(created ? 201 : 200).json({ link, created })
}

export async function mine(req, res) {
  res.json({ links: await listMyLinks(req.user.id) })
}
