import { prisma } from '../../config/prisma.js'
import { AppError } from '../../utils/AppError.js'

export async function updateMyProfile(userId, { name, username, bio }) {
  const taken = await prisma.profile.findFirst({
    where: { username, NOT: { userId } },
  })
  if (taken) throw new AppError('Username is already taken', 409)

  return prisma.profile.update({
    where: { userId },
    data: { name, username, bio: bio || null },
  })
}

export async function getPublicProfile(username) {
  const profile = await prisma.profile.findUnique({
    where: { username },
    select: { name: true, username: true, bio: true, profileImage: true },
  })
  if (!profile) throw new AppError('User not found', 404)
  return profile
}
