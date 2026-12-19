import { AppError } from '../utils/AppError.js'
import { SESSION_COOKIE, findSessionUser } from '../modules/auth/session.service.js'

export async function requireAuth(req, res, next) {
  const token = req.cookies[SESSION_COOKIE]
  if (!token) throw new AppError('Not logged in', 401)

  const user = await findSessionUser(token)
  if (!user) throw new AppError('Session expired, please log in again', 401)

  req.user = user
  next()
}
