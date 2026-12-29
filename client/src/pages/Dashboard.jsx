import { useAuth } from '../context/AuthContext.jsx'

export default function Dashboard() {
  const { user } = useAuth()

  return (
    <div className="bg-white rounded-xl shadow p-6 space-y-2">
      <h1 className="text-2xl font-bold">Welcome, {user.profile?.name}</h1>
      <p className="text-gray-600">Your product feed will appear here in a later milestone.</p>
    </div>
  )
}
