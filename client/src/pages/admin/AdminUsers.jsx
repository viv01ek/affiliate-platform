import { useEffect, useState } from 'react'
import Pager from '../../components/Pager.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useDebounce } from '../../hooks/useDebounce.js'
import { api } from '../../services/api.js'

export default function AdminUsers() {
  const { user: me } = useAuth()
  const [q, setQ] = useState('')
  const debouncedQ = useDebounce(q)
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({ page: String(page) })
    if (debouncedQ.trim()) params.set('q', debouncedQ.trim())

    api
      .get(`/admin/users?${params}`)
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

  async function changeRole(u) {
    const role = u.role === 'ADMIN' ? 'USER' : 'ADMIN'
    const label = role === 'ADMIN' ? 'an admin' : 'a regular user'
    if (!window.confirm(`Make ${u.email} ${label}?`)) return

    setError('')
    try {
      await api.patch(`/admin/users/${u.id}/role`, { role })
      setReloadKey((k) => k + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <input
        type="search"
        placeholder="Search by name, username or email..."
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setPage(1)
        }}
        className="w-full border rounded-lg px-4 py-2 bg-white"
      />

      {error && <p className="text-red-600">{error}</p>}
      {!data && !error && <p className="text-gray-500">Loading...</p>}

      {data && (
        <>
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 border-b">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Links</th>
                  <th className="p-3">Joined</th>
                  <th className="p-3">Role</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u) => (
                  <tr key={u.id} className="border-b last:border-0">
                    <td className="p-3">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-gray-500">@{u.username}</p>
                    </td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.linkCount}</td>
                    <td className="p-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-3">
                      <span
                        className={`text-xs rounded-full px-2 py-0.5 ${
                          u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {u.role.toLowerCase()}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {u.id !== me.id && (
                        <button onClick={() => changeRole(u)} className="text-blue-600 underline">
                          {u.role === 'ADMIN' ? 'Make user' : 'Make admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.items.length === 0 && <p className="text-gray-500">No users found.</p>}
          <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  )
}
