import { registerSchema, loginSchema } from './auth.schemas.js'
import { registerUser, loginUser, publicUser } from './auth.service.js'
import {
  SESSION_COOKIE,
  cookieOptions,
  createSession,
  deleteSession,
} from './session.service.js'

export async function register(req, res) {
  const data = registerSchema.parse(req.body)
  const user = await registerUser(data)
  res.status(201).json({ user })
}

export async function login(req, res) {
  const data = loginSchema.parse(req.body)
  const user = await loginUser(data)
  const { token, expiresAt } = await createSession(user.id)
  res.cookie(SESSION_COOKIE, token, cookieOptions(expiresAt))
  res.json({ user: publicUser(user) })
}

export async function logout(req, res) {
  const token = req.cookies[SESSION_COOKIE]
  if (token) await deleteSession(token)
  res.clearCookie(SESSION_COOKIE, { path: '/' })
  res.json({ message: 'Logged out' })
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) })
}
