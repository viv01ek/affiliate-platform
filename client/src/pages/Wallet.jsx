import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import { formatMinor } from '../utils/formatPrice.js'

const BADGE = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  REVERSED: 'bg-red-100 text-red-800',
  WITHDRAWN: 'bg-gray-200 text-gray-700',
}

function BalanceCard({ label, minor, currency, hint }) {
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold">{formatMinor(minor, currency)}</p>
      <p className="text-xs text-gray-400 mt-1">{hint}</p>
    </div>
  )
}

export default function Wallet() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/wallet')
      .then(setData)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p className="text-red-600">{error}</p>
  if (!data) return <p className="text-gray-500">Loading...</p>

  const { balances, transactions } = data

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Wallet</h1>

      <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl p-4 text-sm">
        This wallet is a record of your earnings. It does not hold money, and withdrawals are not
        available yet.
      </div>

      {balances.length === 0 && (
        <p className="text-gray-500">No earnings yet. Share your links and they'll appear here.</p>
      )}

      {balances.map((b) => (
        <div key={b.currency} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BalanceCard label="Pending" minor={b.pending} currency={b.currency} hint="Purchase reported, awaiting validation" />
          <BalanceCard label="Confirmed" minor={b.confirmed} currency={b.currency} hint="Commission approved" />
          <BalanceCard label="Reversed" minor={b.reversed} currency={b.currency} hint="Cancelled or returned" />
        </div>
      ))}

      <div className="bg-white rounded-xl shadow p-6 space-y-3">
        <h2 className="font-semibold">Transactions</h2>
        {transactions.length === 0 && <p className="text-sm text-gray-500">Nothing here yet.</p>}
        {transactions.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-3 border-b last:border-0 pb-2">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{t.title}</p>
              <p className="text-xs text-gray-500">
                {new Date(t.createdAt).toLocaleString()}
                {t.reference ? ` · Order ${t.reference}` : ''}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-bold">{formatMinor(t.amountMinor, t.currency)}</p>
              <span className={`text-xs rounded-full px-2 py-0.5 ${BADGE[t.status]}`}>
                {t.status.toLowerCase()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
