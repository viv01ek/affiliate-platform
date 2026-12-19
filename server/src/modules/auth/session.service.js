import crypto from 'node:crypto'
import { prisma } from '../../config/prisma.js'

export const SESSION_COOKIE = 'baby_session'
const SESSION_DAYS = 7

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex')

export function cookieOptions(expiresAt) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    path: '/',
  }
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt },
  })
  return { token, expiresAt }
}

export async function findSessionUser(token) {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { profile: true } } },
  })
  if (!session) return null
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } })
    return null
  }
  return session.user
}

export async function deleteSession(token) {
  await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } })
}
