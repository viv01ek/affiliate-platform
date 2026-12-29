import { useEffect, useState } from 'react'
import { api } from '../services/api.js'

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  )
}

export default function Activity() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/tracking/activity')
      .then(setData)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p className="text-red-600">{error}</p>
  if (!data) return <p className="text-gray-500">Loading...</p>

  const { summary, links, recent } = data

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Activity</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total clicks" value={summary.totalClicks} />
        <StatCard label="Last 7 days" value={summary.last7Days} />
        <StatCard label="Links created" value={summary.linkCount} />
      </div>

      <div className="bg-white rounded-xl shadow p-6 space-y-3">
        <h2 className="font-semibold">Clicks per link</h2>
        {links.length === 0 && <p className="text-sm text-gray-500">No links yet. Create one from the Create link page.</p>}
        {links.map((link) => (
          <div key={link.id} className="flex items-center justify-between border-b last:border-0 pb-2">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{link.title}</p>
              <p className="text-xs text-gray-500">/r/{link.code}</p>
            </div>
            <span className="font-bold">{link.clicks}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow p-6 space-y-3">
        <h2 className="font-semibold">Recent clicks</h2>
        {recent.length === 0 && <p className="text-sm text-gray-500">No clicks yet. Share a link and they'll appear here.</p>}
        {recent.map((click) => (
          <div key={click.id} className="flex items-center justify-between border-b last:border-0 pb-2 text-sm">
            <div className="min-w-0">
              <p className="font-medium truncate">{click.title}</p>
              <p className="text-xs text-gray-500">{new Date(click.createdAt).toLocaleString()}</p>
            </div>
            <span className="text-gray-500">{click.source || 'Direct'}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
