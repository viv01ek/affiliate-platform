import { useEffect, useState } from 'react'
import Pager from '../../components/Pager.jsx'
import { useDebounce } from '../../hooks/useDebounce.js'
import { api } from '../../services/api.js'
import { formatPrice } from '../../utils/formatPrice.js'

function ProductForm({ initial, providers, categories, onSaved, onCancel }) {
  const isNew = !initial
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    price: initial?.price ?? '',
    currency: initial?.currency ?? 'USD',
    externalUrl: initial?.externalUrl ?? '',
    imageUrl: initial?.imageUrl ?? '',
    providerSlug: providers[0]?.slug ?? '',
    categorySlug: initial?.category?.slug ?? '',
    status: initial?.status ?? 'ACTIVE',
  })
  const [error, setError] = useState('')
  const [details, setDetails] = useState([])
  const [busy, setBusy] = useState(false)

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setDetails([])
    setBusy(true)

    const payload = { title: form.title, currency: form.currency, status: form.status }
    if (form.description.trim()) payload.description = form.description
    if (form.price !== '') payload.price = Number(form.price)
    if (form.imageUrl.trim()) payload.imageUrl = form.imageUrl
    if (form.categorySlug) payload.categorySlug = form.categorySlug
    if (isNew) {
      payload.externalUrl = form.externalUrl
      payload.providerSlug = form.providerSlug
    }

    try {
      if (isNew) await api.post('/products', payload)
      else await api.patch(`/products/${initial.id}`, payload)
      onSaved()
    } catch (err) {
      setError(err.message)
      setDetails(err.details || [])
    } finally {
      setBusy(false)
    }
  }

  const input = 'w-full border rounded-lg px-3 py-2 text-sm'
  const label = 'block text-sm font-medium mb-1'

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-3">
      <h2 className="font-semibold">{isNew ? 'New product' : 'Edit product'}</h2>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {details.length > 0 && (
        <ul className="text-sm text-red-600 list-disc pl-5">
          {details.map((d, i) => (
            <li key={i}>{d.field ? `${d.field}: ` : ''}{d.message}</li>
          ))}
        </ul>
      )}

      <div>
        <label className={label}>Title</label>
        <input value={form.title} onChange={update('title')} className={input} required />
      </div>

      <div>
        <label className={label}>Description</label>
        <textarea value={form.description} onChange={update('description')} rows={3} className={input} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label}>Price</label>
          <input type="number" step="0.01" min="0" value={form.price} onChange={update('price')} className={input} />
        </div>
        <div>
          <label className={label}>Currency</label>
          <input value={form.currency} onChange={update('currency')} maxLength={3} className={input} />
        </div>
      </div>

      <div>
        <label className={label}>Provider product URL</label>
        <input
          value={form.externalUrl}
          onChange={update('externalUrl')}
          placeholder="https://example.com/products/my-product"
          disabled={!isNew}
          className={`${input} ${!isNew ? 'bg-gray-100 text-gray-500' : ''}`}
          required
        />
        {!isNew && <p className="text-xs text-gray-500 mt-1">The URL can't be changed after creation.</p>}
      </div>

      <div>
        <label className={label}>Image URL (optional)</label>
        <input value={form.imageUrl} onChange={update('imageUrl')} className={input} />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className={label}>Provider</label>
          <select value={form.providerSlug} onChange={update('providerSlug')} disabled={!isNew} className={input}>
            {isNew
              ? providers.map((p) => (
                  <option key={p.slug} value={p.slug}>{p.name}</option>
                ))
              : <option>{initial.provider.name}</option>}
          </select>
        </div>
        <div>
          <label className={label}>Category</label>
          <select value={form.categorySlug} onChange={update('categorySlug')} className={input}>
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Status</label>
          <select value={form.status} onChange={update('status')} className={input}>
            <option value="ACTIVE">Active</option>
            <option value="HIDDEN">Hidden</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button disabled={busy} className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50">
          {busy ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={onCancel} className="border rounded-lg px-4 py-2 text-sm hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </form>
  )
}

export default function AdminProducts() {
  const [q, setQ] = useState('')
  const debouncedQ = useDebounce(q)
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [providers, setProviders] = useState([])
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null) // null, 'new', or a product
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    api.get('/admin/providers').then((res) => setProviders(res.providers)).catch(() => {})
    api.get('/products/categories').then((res) => setCategories(res.categories)).catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({ page: String(page) })
    if (debouncedQ.trim()) params.set('q', debouncedQ.trim())

    api
      .get(`/admin/products?${params}`)
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })

    return () => {
      cancelled = true
    }
  }, [debouncedQ, page, reloadKey])

  async function toggleStatus(product) {
    setError('')
    try {
      await api.patch(`/products/${product.id}`, {
        status: product.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE',
      })
      setReloadKey((k) => k + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  function saved() {
    setEditing(null)
    setReloadKey((k) => k + 1)
  }

  return (
    <div className="space-y-4">
      {editing && (
        <ProductForm
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? null : editing}
          providers={providers}
          categories={categories}
          onSaved={saved}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="flex gap-3">
        <input
          type="search"
          placeholder="Search products..."
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setPage(1)
          }}
          className="flex-1 border rounded-lg px-4 py-2 bg-white"
        />
        <button
          onClick={() => setEditing('new')}
          className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium"
        >
          New product
        </button>
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {!data && !error && <p className="text-gray-500">Loading...</p>}

      {data && (
        <>
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 border-b">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Status</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="p-3">
                      <p className="font-medium">{p.title}</p>
                      <p className="text-xs text-gray-500">{p.provider.name}</p>
                    </td>
                    <td className="p-3">{p.category?.name ?? '-'}</td>
                    <td className="p-3">{formatPrice(p.price, p.currency) ?? '-'}</td>
                    <td className="p-3">
                      <span
                        className={`text-xs rounded-full px-2 py-0.5 ${
                          p.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {p.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-3 whitespace-nowrap">
                      <button onClick={() => setEditing(p)} className="text-blue-600 underline">Edit</button>
                      <button onClick={() => toggleStatus(p)} className="text-blue-600 underline">
                        {p.status === 'ACTIVE' ? 'Hide' : 'Show'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.items.length === 0 && <p className="text-gray-500">No products found.</p>}
          <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  )
}
