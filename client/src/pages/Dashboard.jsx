import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6 space-y-3">
        <h1 className="text-2xl font-bold">Welcome, {user.profile?.name}</h1>
        <p className="text-gray-600">Username: @{user.profile?.username}</p>
        <p className="text-gray-600">Email: {user.email}</p>
        <button onClick={handleLogout} className="bg-gray-800 text-white rounded-lg px-4 py-2">
          Log out
        </button>
      </div>
    </div>
  )
}
