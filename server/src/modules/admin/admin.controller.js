import { listQuerySchema, roleSchema } from './admin.schemas.js'
import {
  getStats,
  listAllProducts,
  listProviders,
  listUsers,
  setUserRole,
} from './admin.service.js'

export async function stats(req, res) {
  res.json(await getStats())
}

export async function products(req, res) {
  res.json(await listAllProducts(listQuerySchema.parse(req.query)))
}

export async function providers(req, res) {
  res.json({ providers: await listProviders() })
}

export async function users(req, res) {
  res.json(await listUsers(listQuerySchema.parse(req.query)))
}

export async function changeRole(req, res) {
  const { role } = roleSchema.parse(req.body)
  res.json({ user: await setUserRole(req.user.id, req.params.id, role) })
}
