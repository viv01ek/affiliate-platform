import crypto from 'node:crypto'
import { prisma } from '../../config/prisma.js'
import { AppError } from '../../utils/AppError.js'
import { getAdapter, findAdapterForUrl } from './adapters/index.js'

function normalizeUrl(raw) {
  let url
  try {
    url = new URL(raw)
  } catch {
    throw new AppError('Enter a valid URL', 400)
  }
  if (!['http:', 'https:'].includes(url.protocol)) throw new AppError('Enter a valid URL', 400)
  url.hash = ''
  return url.toString()
}

async function uniqueCode() {
  for (let i = 0; i < 5; i++) {
    const code = crypto.randomBytes(6).toString('base64url')
    const taken = await prisma.affiliateLink.findUnique({ where: { code } })
    if (!taken) return code
  }
  throw new AppError('Could not create a link, please try again', 500)
}

function serializeLink(link) {
  return {
    id: link.id,
    code: link.code,
    createdAt: link.createdAt,
    productId: link.productId,
    title: link.product?.title ?? new URL(link.originalUrl).hostname,
  }
}

async function resolveTarget({ productId, url }) {
  if (productId) {
    const product = await prisma.product.findFirst({
      where: { id: productId, status: 'ACTIVE' },
      include: { provider: true },
    })
    if (!product) throw new AppError('Product not found', 404)
    return { provider: product.provider, product, originalUrl: product.externalUrl }
  }

  const originalUrl = normalizeUrl(url)
  const adapter = findAdapterForUrl(originalUrl)
  if (!adapter) throw new AppError('This website is not a supported affiliate partner', 400)

  const provider = await prisma.affiliateProvider.findUnique({ where: { slug: adapter.slug } })
  if (!provider) throw new AppError('This website is not a supported affiliate partner', 400)

  const product = await prisma.product.findFirst({
    where: { providerId: provider.id, externalUrl: originalUrl, status: 'ACTIVE' },
  })
  return { provider, product, originalUrl }
}

export async function createLink(user, input) {
  const { provider, product, originalUrl } = await resolveTarget(input)

  if (!provider.isActive) throw new AppError('This provider is not available right now', 400)
  const adapter = getAdapter(provider.slug)
  if (!adapter) throw new AppError('This provider is not available right now', 400)

  const existing = await prisma.affiliateLink.findUnique({
    where: {
      userId_providerId_originalUrl: { userId: user.id, providerId: provider.id, originalUrl },
    },
    include: { product: { select: { title: true } } },
  })
  if (existing) return { link: serializeLink(existing), created: false }

  const code = await uniqueCode()
  const destinationUrl = adapter.buildLink({ url: originalUrl, code })

  const link = await prisma.affiliateLink.create({
    data: {
      code,
      userId: user.id,
      providerId: provider.id,
      productId: product?.id ?? null,
      originalUrl,
      destinationUrl,
    },
    include: { product: { select: { title: true } } },
  })

  return { link: serializeLink(link), created: true }
}

export async function listMyLinks(userId) {
  const links = await prisma.affiliateLink.findMany({
    where: { userId },
    include: { product: { select: { title: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  return links.map(serializeLink)
}
