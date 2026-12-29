import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../services/api.js'

export default function Settings() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({
    name: user.profile.name,
    username: user.profile.username,
    bio: user.profile.bio || '',
  })
  const [error, setError] = useState('')
  const [details, setDetails] = useState([])
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  function update(field) {
    return (e) => {
      setForm({ ...form, [field]: e.target.value })
      setSaved(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setDetails([])
    setSaved(false)
    setBusy(true)
    try {
      const data = await api.patch('/users/me', form)
      setUser(data.user)
      setSaved(true)
    } catch (err) {
      setError(err.message)
      setDetails(err.details || [])
    } finally {
      setBusy(false)
    }
  }

  const inputClass = 'w-full border rounded-lg px-3 py-2'

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold">Settings</h1>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {details.length > 0 && (
        <ul className="text-sm text-red-600 list-disc pl-5">
          {details.map((d, i) => (
            <li key={i}>{d.message}</li>
          ))}
        </ul>
      )}
      {saved && <p className="text-sm text-green-600">Profile saved.</p>}

      <div>
        <label className="block text-sm font-medium mb-1">Full name</label>
        <input value={form.name} onChange={update('name')} className={inputClass} required />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Username</label>
        <input value={form.username} onChange={update('username')} className={inputClass} required />
        <p className="text-xs text-gray-500 mt-1">Your public page: /u/{form.username}</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Bio</label>
        <textarea value={form.bio} onChange={update('bio')} rows={3} className={inputClass} />
        <p className="text-xs text-gray-500 mt-1">{form.bio.length}/160</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <input value={user.email} disabled className={`${inputClass} bg-gray-100 text-gray-500`} />
      </div>

      <button
        disabled={busy}
        className="bg-blue-600 text-white rounded-lg px-4 py-2 font-medium disabled:opacity-50"
      >
        {busy ? 'Saving...' : 'Save changes'}
      </button>
    </form>
  )
}

