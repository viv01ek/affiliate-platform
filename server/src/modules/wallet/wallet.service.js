import { prisma } from '../../config/prisma.js'
import { AppError } from '../../utils/AppError.js'

// Which status changes are allowed: target status -> statuses it may come from
const ALLOWED_TRANSITIONS = {
  CONFIRMED: ['PENDING'],
  REVERSED: ['PENDING', 'CONFIRMED'],
}

const linkTitle = (link) => link.product?.title ?? new URL(link.originalUrl).hostname

export async function recordPurchase({
  providerSlug,
  subid,
  orderId,
  saleMinor,
  commissionMinor,
  currency,
}) {
  const provider = await prisma.affiliateProvider.findUnique({ where: { slug: providerSlug } })
  if (!provider || !provider.isActive) throw new AppError('Unknown provider', 400)

  const link = await prisma.affiliateLink.findUnique({ where: { code: subid } })
  if (!link || link.providerId !== provider.id) throw new AppError('Unknown link', 404)

  const key = { providerId_externalOrderId: { providerId: provider.id, externalOrderId: orderId } }

  // Providers retry webhooks, so the same order may arrive twice. Never pay twice.
  if (await prisma.conversion.findUnique({ where: key })) return { duplicate: true }

  // The user's share of the provider's commission, rounded down to whole cents
  const userMinor = Math.floor((commissionMinor * provider.userShareBps) / 10000)

  try {
    // Both rows are saved together, or neither is
    await prisma.$transaction(async (tx) => {
      const conversion = await tx.conversion.create({
        data: {
          linkId: link.id,
          providerId: provider.id,
          externalOrderId: orderId,
          saleMinor,
          commissionMinor,
          currency,
        },
      })
      await tx.walletTransaction.create({
        data: {
          userId: link.userId,
          type: 'COMMISSION',
          amountMinor: userMinor,
          currency,
          status: 'PENDING',
          conversionId: conversion.id,
          providerReference: orderId,
        },
      })
    })
  } catch (err) {
    // Two identical requests at the same moment: the second one lands here
    if (await prisma.conversion.findUnique({ where: key })) return { duplicate: true }
    throw err
  }

  return { duplicate: false }
}

export async function updateCommissionStatus(providerSlug, orderId, target) {
  const provider = await prisma.affiliateProvider.findUnique({ where: { slug: providerSlug } })
  if (!provider) throw new AppError('Unknown provider', 400)

  const conversion = await prisma.conversion.findUnique({
    where: { providerId_externalOrderId: { providerId: provider.id, externalOrderId: orderId } },
    include: { transactions: true },
  })
  if (!conversion) throw new AppError('Order not found', 404)

  const transaction = conversion.transactions.find((t) => t.type === 'COMMISSION')
  if (!transaction) throw new AppError('Order has no commission', 404)

  if (transaction.status === target) return { changed: false }

  if (!ALLOWED_TRANSITIONS[target].includes(transaction.status)) {
    throw new AppError(
      `Cannot change a ${transaction.status.toLowerCase()} commission to ${target.toLowerCase()}`,
      409,
    )
  }

  await prisma.walletTransaction.update({
    where: { id: transaction.id },
    data: { status: target },
  })
  return { changed: true }
}

export async function getWallet(userId) {
  const [sums, transactions] = await Promise.all([
    prisma.walletTransaction.groupBy({
      by: ['currency', 'status'],
      where: { userId },
      _sum: { amountMinor: true },
    }),
    prisma.walletTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: {
        conversion: { include: { link: { include: { product: { select: { title: true } } } } } },
      },
    }),
  ])

  // Balances are always calculated from the transactions, never stored
  const byCurrency = {}
  for (const row of sums) {
    byCurrency[row.currency] ??= {
      currency: row.currency,
      pending: 0,
      confirmed: 0,
      reversed: 0,
      withdrawn: 0,
    }
    byCurrency[row.currency][row.status.toLowerCase()] = row._sum.amountMinor ?? 0
  }

  return {
    balances: Object.values(byCurrency),
    transactions: transactions.map((t) => ({
      id: t.id,
      type: t.type,
      status: t.status,
      amountMinor: t.amountMinor,
      currency: t.currency,
      createdAt: t.createdAt,
      title: t.conversion ? linkTitle(t.conversion.link) : t.type,
      reference: t.providerReference,
    })),
  }
}
