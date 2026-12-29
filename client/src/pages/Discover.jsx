import { useEffect, useState } from 'react'
import ProductCard from '../components/ProductCard.jsx'
import { useDebounce } from '../hooks/useDebounce.js'
import { api } from '../services/api.js'

const PAGE_SIZE = 6

function buildQuery({ q, category, page }) {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE), page: String(page) })
  if (q) params.set('q', q)
  if (category) params.set('category', category)
  return `/products?${params}`
}

export default function Discover() {
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)

  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  // Load the category buttons once
  useEffect(() => {
    api
      .get('/products/categories')
      .then((data) => setCategories(data.categories))
      .catch(() => {})
  }, [])

  // Start over (page 1) whenever the search text or category changes
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    api
      .get(buildQuery({ q: debouncedSearch.trim(), category, page: 1 }))
      .then((data) => {
        if (cancelled) return
        setItems(data.items)
        setPage(1)
        setTotalPages(data.totalPages)
        setTotal(data.total)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [debouncedSearch, category])

  async function loadMore() {
    setLoadingMore(true)
    try {
      const data = await api.get(
        buildQuery({ q: debouncedSearch.trim(), category, page: page + 1 }),
      )
      setItems((prev) => [...prev, ...data.items])
      setPage(data.page)
      setTotalPages(data.totalPages)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  const pill = (active) =>
    `px-3 py-1 rounded-full text-sm border ${
      active ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 hover:bg-gray-50'
    }`

  return (
    <div className="space-y-5">
      <input
        type="search"
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded-lg px-4 py-2 bg-white"
      />

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setCategory('')} className={pill(category === '')}>
          All
        </button>
        {categories.map((c) => (
          <button key={c.slug} onClick={() => setCategory(c.slug)} className={pill(category === c.slug)}>
            {c.name}
          </button>
        ))}
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {loading && <p className="text-gray-500">Loading products...</p>}

      {!loading && !error && items.length === 0 && (
        <p className="text-gray-500">No products found. Try a different search or category.</p>
      )}

      {!loading && items.length > 0 && (
        <>
          <p className="text-sm text-gray-500">
            Showing {items.length} of {total} products
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {page < totalPages && (
            <div className="text-center">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="bg-white border rounded-lg px-5 py-2 hover:bg-gray-50 disabled:opacity-50"
              >
                {loadingMore ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
