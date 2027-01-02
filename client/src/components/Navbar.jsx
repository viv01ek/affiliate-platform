import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white shadow px-6 py-3 flex items-center justify-between">
      <Link to="/" className="font-bold text-blue-600 text-lg">Baby</Link>
      <div className="flex items-center gap-4 text-sm">
        <Link to="/" className="hover:text-blue-600">Discover</Link>
        <Link to="/create" className="hover:text-blue-600">Create link</Link>
        <Link to="/wallet" className="hover:text-blue-600">Wallet</Link>
        <Link to="/activity" className="hover:text-blue-600">Activity</Link>
        <Link to={`/u/${user.profile.username}`} className="hover:text-blue-600">My profile</Link>
        <Link to="/settings" className="hover:text-blue-600">Settings</Link>
        {user.role === 'ADMIN' && (
          <Link to="/admin" className="text-purple-700 font-medium hover:text-purple-900">Admin</Link>
        )}
        <button onClick={handleLogout} className="text-gray-600 hover:text-red-600">Log out</button>
      </div>
    </nav>
  )
}
