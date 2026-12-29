import { prisma } from '../src/config/prisma.js'

const provider = await prisma.affiliateProvider.upsert({
  where: { slug: 'test-provider' },
  update: {},
  create: { name: 'Test Provider', slug: 'test-provider' },
})

const categoryData = [
  ['Electronics', 'electronics'],
  ['Fashion', 'fashion'],
  ['Home & Kitchen', 'home-kitchen'],
  ['Books', 'books'],
]

const categories = {}
for (const [name, slug] of categoryData) {
  categories[slug] = await prisma.category.upsert({
    where: { slug },
    update: {},
    create: { name, slug },
  })
}

const products = [
  { slug: 'wireless-headphones', title: 'Wireless Noise-Cancelling Headphones', description: 'Over-ear Bluetooth headphones with 30-hour battery life.', price: 79.99, category: 'electronics' },
  { slug: 'smart-watch', title: 'Fitness Smart Watch', description: 'Tracks steps, heart rate and sleep, with a week-long battery.', price: 49.5, category: 'electronics' },
  { slug: 'portable-charger', title: 'Portable Power Bank 20000mAh', description: 'Fast-charging power bank with two USB ports.', price: 24.99, category: 'electronics' },
  { slug: 'running-shoes', title: 'Lightweight Running Shoes', description: 'Breathable mesh shoes with cushioned soles.', price: 59.0, category: 'fashion' },
  { slug: 'denim-jacket', title: 'Classic Denim Jacket', description: 'Everyday denim jacket in a relaxed fit.', price: 44.9, category: 'fashion' },
  { slug: 'coffee-maker', title: 'Programmable Coffee Maker', description: '12-cup coffee maker with a timer and reusable filter.', price: 39.99, category: 'home-kitchen' },
  { slug: 'knife-set', title: 'Stainless Steel Knife Set', description: 'Five-piece kitchen knife set with a wooden block.', price: 34.95, category: 'home-kitchen' },
  { slug: 'habits-book', title: 'Building Better Habits (Paperback)', description: 'A practical guide to creating routines that last.', price: 12.99, category: 'books' },
]

for (const p of products) {
  const externalUrl = `https://example.com/products/${p.slug}`
  await prisma.product.upsert({
    where: { providerId_externalUrl: { providerId: provider.id, externalUrl } },
    update: {},
    create: {
      title: p.title,
      description: p.description,
      price: p.price,
      externalUrl,
      providerId: provider.id,
      categoryId: categories[p.category].id,
    },
  })
}

console.log(`Seeded 1 provider, ${categoryData.length} categories, ${products.length} products`)
await prisma.$disconnect()
