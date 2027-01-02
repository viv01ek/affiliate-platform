import { prisma } from '../../config/prisma.js'
import { AppError } from '../../utils/AppError.js'

// What strangers are allowed to see. Note: no externalUrl.
const publicSelect = {
  id: true,
  title: true,
  description: true,
  imageUrl: true,
  price: true,
  currency: true,
  category: { select: { name: true, slug: true } },
  provider: { select: { name: true } },
}

// What admins see: the public fields plus the private ones.
export const adminSelect = { ...publicSelect, externalUrl: true, status: true }

export async function listProducts({ q, category, page, limit }) {
  const where = {
    status: 'ACTIVE',
    ...(category && { category: { slug: category } }),
    ...(q && {
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ],
    }),
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: publicSelect,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ])

  return { items, page, limit, total, totalPages: Math.ceil(total / limit) }
}

export async function listCategories() {
  return prisma.category.findMany({
    select: { name: true, slug: true },
    orderBy: { name: 'asc' },
  })
}

export async function getProduct(id) {
  const product = await prisma.product.findFirst({
    where: { id, status: 'ACTIVE' },
    select: publicSelect,
  })
  if (!product) throw new AppError('Product not found', 404)
  return product
}

async function resolveRefs({ providerSlug, categorySlug }) {
  const refs = {}

  if (providerSlug) {
    const provider = await prisma.affiliateProvider.findUnique({ where: { slug: providerSlug } })
    if (!provider) throw new AppError('Unknown provider', 400)
    refs.providerId = provider.id
  }

  if (categorySlug) {
    const category = await prisma.category.findUnique({ where: { slug: categorySlug } })
    if (!category) throw new AppError('Unknown category', 400)
    refs.categoryId = category.id
  }

  return refs
}

export async function createProduct(input) {
  const { providerSlug, categorySlug, ...fields } = input
  const refs = await resolveRefs({ providerSlug, categorySlug })

  const duplicate = await prisma.product.findUnique({
    where: {
      providerId_externalUrl: { providerId: refs.providerId, externalUrl: fields.externalUrl },
    },
  })
  if (duplicate) throw new AppError('This product is already in the catalog', 409)

  return prisma.product.create({
    data: { ...fields, ...refs },
    select: adminSelect,
  })
}

export async function updateProduct(id, input) {
  const existing = await prisma.product.findUnique({ where: { id } })
  if (!existing) throw new AppError('Product not found', 404)

  const { providerSlug, categorySlug, ...fields } = input
  const refs = await resolveRefs({ providerSlug, categorySlug })

  return prisma.product.update({
    where: { id },
    data: { ...fields, ...refs },
    select: adminSelect,
  })
}

