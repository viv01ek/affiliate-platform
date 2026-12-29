import crypto from 'node:crypto'
import { prisma } from '../../config/prisma.js'

const BOT_PATTERN =
  /bot|crawl|spider|preview|slurp|facebookexternalhit|whatsapp|telegram|curl|wget|python-requests|headless/i

function isBotUserAgent(userAgent) {
  return !userAgent || BOT_PATTERN.test(userAgent)
}

function hashIp(ip) {
  const secret = process.env.IP_HASH_SECRET
  if (!ip || !secret) return null
  return crypto.createHmac('sha256', secret).update(ip).digest('hex')
}

function referrerHost(referer) {
  if (!referer) return null
  try {
    return new URL(referer).hostname
  } catch {
    return null
  }
}

// Deliberately not awaited by the caller: the visitor must never wait for this.
export function recordClick(linkId, req) {
  const userAgent = req.get('user-agent') || null

  prisma.click
    .create({
      data: {
        linkId,
        referrer: referrerHost(req.get('referer')),
        userAgent: userAgent ? userAgent.slice(0, 300) : null,
        ipHash: hashIp(req.ip),
        isBot: isBotUserAgent(userAgent),
      },
    })
    .catch((err) => console.error('Failed to record click:', err.message))
}

const linkTitle = (link) => link.product?.title ?? new URL(link.originalUrl).hostname

export async function getActivity(userId) {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const humanClicks = { isBot: false, link: { userId } }

  const [links, counts, last7Days, recent] = await Promise.all([
    prisma.affiliateLink.findMany({
      where: { userId },
      include: { product: { select: { title: true } } },
    }),
    prisma.click.groupBy({ by: ['linkId'], where: humanClicks, _count: { _all: true } }),
    prisma.click.count({ where: { ...humanClicks, createdAt: { gte: sevenDaysAgo } } }),
    prisma.click.findMany({
      where: humanClicks,
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { link: { include: { product: { select: { title: true } } } } },
    }),
  ])

  const countByLink = Object.fromEntries(counts.map((c) => [c.linkId, c._count._all]))

  const items = links
    .map((link) => ({
      id: link.id,
      code: link.code,
      title: linkTitle(link),
      clicks: countByLink[link.id] ?? 0,
    }))
    .sort((a, b) => b.clicks - a.clicks)

  return {
    summary: {
      totalClicks: items.reduce((sum, link) => sum + link.clicks, 0),
      last7Days,
      linkCount: links.length,
    },
    links: items,
    recent: recent.map((click) => ({
      id: click.id,
      createdAt: click.createdAt,
      title: linkTitle(click.link),
      code: click.link.code,
      source: click.referrer,
    })),
  }
}
