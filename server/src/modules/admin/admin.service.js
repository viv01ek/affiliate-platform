import { prisma } from '../../config/prisma.js'
import { AppError } from '../../utils/AppError.js'
import { adminSelect } from '../products/products.service.js'

export async function getStats() {
  const [users, activeProducts, hiddenProducts, links, clicks, conversions, pending] =
    await Promise.all([
      prisma.user.count(),
      prisma.product.count({ where: { status: 'ACTIVE' } }),
      prisma.product.count({ where: { status: 'HIDDEN' } }),
      prisma.affiliateLink.count(),
      prisma.click.count({ where: { isBot: false } }),
      prisma.conversion.count(),
      prisma.walletTransaction.groupBy({
        by: ['currency'],
        where: { status: 'PENDING' },
        _sum: { amountMinor: true },
        _count: { _all: true },
      }),
    ])

  return {
    users,
    activeProducts,
    hiddenProducts,
    links,
    clicks,
    conversions,
    pendingCommissions: pending.map((row) => ({
      currency: row.currency,
      amountMinor: row._sum.amountMinor ?? 0,
      count: row._count._all,
    })),
  }
}

export async function listAllProducts({ q, page, limit }) {
  const where = q
    ? {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { externalUrl: { contains: q, mode: 'insensitive' } },
        ],
      }
    : {}

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: adminSelect,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ])

  return { items, page, total, totalPages: Math.ceil(total / limit) }
}

export async function listProviders() {
  return prisma.affiliateProvider.findMany({
    select: { name: true, slug: true, isActive: true },
    orderBy: { name: 'asc' },
  })
}

export async function listUsers({ q, page, limit }) {
  const where = q
    ? {
        OR: [
          { email: { contains: q, mode: 'insensitive' } },
          { profile: { username: { contains: q, mode: 'insensitive' } } },
          { profile: { name: { contains: q, mode: 'insensitive' } } },
        ],
      }
    : {}

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        profile: { select: { name: true, username: true } },
        _count: { select: { affiliateLinks: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ])

  return {
    items: users.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      name: u.profile?.name ?? '',
      username: u.profile?.username ?? '',
      linkCount: u._count.affiliateLinks,
    })),
    page,
    total,
    totalPages: Math.ceil(total / limit),
  }
}

export async function setUserRole(actorId, targetId, role) {
  if (actorId === targetId) throw new AppError('You cannot change your own role', 400)

  const user = await prisma.user.findUnique({ where: { id: targetId } })
  if (!user) throw new AppError('User not found', 404)

  return prisma.user.update({
    where: { id: targetId },
    data: { role },
    select: { id: true, role: true },
  })
}
