import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [details, setDetails] = useState([])
  const [busy, setBusy] = useState(false)

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setDetails([])
    setBusy(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setError(err.message)
      setDetails(err.details || [])
    } finally {
      setBusy(false)
    }
  }

  const inputClass = 'w-full border rounded-lg px-3 py-2'

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white rounded-xl shadow p-6 space-y-4">
        <h1 className="text-2xl font-bold">Create account</h1>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {details.length > 0 && (
          <ul className="text-sm text-red-600 list-disc pl-5">
            {details.map((d, i) => (
              <li key={i}>{d.message}</li>
            ))}
          </ul>
        )}

        <input placeholder="Full name" value={form.name} onChange={update('name')} className={inputClass} required />
        <input placeholder="Username" value={form.username} onChange={update('username')} className={inputClass} required />
        <input type="email" placeholder="Email" value={form.email} onChange={update('email')} className={inputClass} required />
        <input type="password" placeholder="Password (min 8 characters)" value={form.password} onChange={update('password')} className={inputClass} required />

        <button
          disabled={busy}
          className="w-full bg-blue-600 text-white rounded-lg py-2 font-medium disabled:opacity-50"
        >
          {busy ? 'Creating...' : 'Register'}
        </button>

        <p className="text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 underline">Log in</Link>
        </p>
      </form>
    </div>
  )
}
