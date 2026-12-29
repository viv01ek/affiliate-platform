import { testAdapter } from './testAdapter.js'

const adapters = { [testAdapter.slug]: testAdapter }

export function getAdapter(slug) {
  return adapters[slug] ?? null
}

export function findAdapterForUrl(url) {
  return Object.values(adapters).find((adapter) => adapter.supportsUrl(url)) ?? null
}
