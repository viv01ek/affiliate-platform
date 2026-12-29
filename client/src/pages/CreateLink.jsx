import { useEffect, useState } from 'react'
import SharePanel from '../components/SharePanel.jsx'
import { api } from '../services/api.js'

const shortUrl = (code) => `${window.location.origin}/r/${code}`

export default function CreateLink() {
  const [url, setUrl] = useState('')
  const [productId, setProductId] = useState('')
  const [products, setProducts] = useState([])
  const [links, setLinks] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [copiedCode, setCopiedCode] = useState('')

  useEffect(() => {
    api.get('/products?limit=50').then((data) => setProducts(data.items)).catch(() => {})
    api.get('/affiliate/links').then((data) => setLinks(data.links)).catch(() => {})
  }, [])

  async function generate(body) {
    setError('')
    setResult(null)
    setBusy(true)
    try {
      const data = await api.post('/affiliate/links', body)
      setResult(data.link)
      setLinks((prev) => (prev.some((l) => l.id === data.link.id) ? prev : [data.link, ...prev]))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function submitUrl(e) {
    e.preventDefault()
    generate({ url })
  }

  function submitProduct(e) {
    e.preventDefault()
    if (productId) generate({ productId })
  }

  async function copy(code) {
    try {
      await navigator.clipboard.writeText(shortUrl(code))
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(''), 2000)
    } catch {
      // Clipboard blocked: nothing else to do here
    }
  }

  const inputClass = 'w-full border rounded-lg px-3 py-2'
  const buttonClass = 'bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50'

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Create an affiliate link</h1>

      <form onSubmit={submitUrl} className="bg-white rounded-xl shadow p-6 space-y-3">
        <h2 className="font-semibold">Paste a product URL</h2>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/products/coffee-maker"
          className={inputClass}
          required
        />
        <button disabled={busy} className={buttonClass}>
          {busy ? 'Creating...' : 'Generate link'}
        </button>
      </form>

      <form onSubmit={submitProduct} className="bg-white rounded-xl shadow p-6 space-y-3">
        <h2 className="font-semibold">Or choose a product</h2>
        <select value={productId} onChange={(e) => setProductId(e.target.value)} className={inputClass}>
          <option value="">Select a product...</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <button disabled={busy || !productId} className={buttonClass}>
          Generate link
        </button>
      </form>

      {error && <p className="text-red-600">{error}</p>}

      {result && (
        <div className="bg-white rounded-xl shadow p-6">
          <SharePanel url={shortUrl(result.code)} title={result.title} heading={`Your link for: ${result.title}`} />
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-6 space-y-3">
        <h2 className="font-semibold">Your links</h2>
        {links.length === 0 && <p className="text-sm text-gray-500">You haven't created any links yet.</p>}
        {links.map((link) => (
          <div key={link.id} className="flex items-center justify-between gap-3 border-b last:border-0 pb-2">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{link.title}</p>
              <p className="text-xs text-gray-500 truncate">{shortUrl(link.code)}</p>
            </div>
            <button onClick={() => copy(link.code)} className="text-sm border rounded-lg px-3 py-1 hover:bg-gray-50">
              {copiedCode === link.code ? 'Copied!' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
