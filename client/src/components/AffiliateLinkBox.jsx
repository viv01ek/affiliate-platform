import { useState } from 'react'
import SharePanel from './SharePanel.jsx'
import { api } from '../services/api.js'

export default function AffiliateLinkBox({ productId, title }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function getLink() {
    setError('')
    setBusy(true)
    try {
      const data = await api.post('/affiliate/links', { productId })
      setCode(data.link.code)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (code) {
    return (
      <SharePanel
        url={`${window.location.origin}/r/${code}`}
        title={title}
        heading="Your affiliate link"
      />
    )
  }

  return (
    <div className="space-y-2">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        onClick={getLink}
        disabled={busy}
        className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {busy ? 'Creating...' : 'Get my affiliate link'}
      </button>
    </div>
  )
}
