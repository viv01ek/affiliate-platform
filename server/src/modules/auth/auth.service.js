import bcrypt from 'bcryptjs'
import { prisma } from '../../config/prisma.js'
import { AppError } from '../../utils/AppError.js'

export function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    profile: user.profile
      ? { name: user.profile.name, username: user.profile.username, bio: user.profile.bio, profileImage: user.profile.profileImage }
      : null,
  }
}

export async function registerUser({ name, username, email, password }) {
  const emailTaken = await prisma.user.findUnique({ where: { email } })
  if (emailTaken) throw new AppError('Email is already registered', 409)

  const usernameTaken = await prisma.profile.findUnique({ where: { username } })
  if (usernameTaken) throw new AppError('Username is already taken', 409)

  const passwordHash = await bcrypt.hash(password, 12)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      profile: { create: { name, username } },
    },
    include: { profile: true },
  })

  return publicUser(user)
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { profile: true },
  })
  const passwordOk = user && (await bcrypt.compare(password, user.passwordHash))
  if (!passwordOk) throw new AppError('Invalid email or password', 401)
  return user
}

