import { useEffect, useState } from 'react'
import { api } from '../../services/api.js'
import { formatMinor } from '../../utils/formatPrice.js'

function Stat({ label, value }) {
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  )
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(setStats)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p className="text-red-600">{error}</p>
  if (!stats) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Stat label="Users" value={stats.users} />
        <Stat label="Active products" value={stats.activeProducts} />
        <Stat label="Hidden products" value={stats.hiddenProducts} />
        <Stat label="Affiliate links" value={stats.links} />
        <Stat label="Clicks (humans)" value={stats.clicks} />
        <Stat label="Purchases reported" value={stats.conversions} />
      </div>

      <div className="bg-white rounded-xl shadow p-4">
        <p className="text-sm text-gray-500 mb-2">Pending commissions awaiting validation</p>
        {stats.pendingCommissions.length === 0 && <p className="text-sm">None</p>}
        {stats.pendingCommissions.map((p) => (
          <p key={p.currency} className="font-bold">
            {formatMinor(p.amountMinor, p.currency)}{' '}
            <span className="text-sm font-normal text-gray-500">
              across {p.count} transaction{p.count === 1 ? '' : 's'}
            </span>
          </p>
        ))}
      </div>
    </div>
  )
}
