import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../services/api.js'

export default function PublicProfile() {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setProfile(null)
    setError('')
    api
      .get(`/users/${username}`)
      .then((data) => setProfile(data.profile))
      .catch((err) => setError(err.message))
  }, [username])

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow p-6 text-center space-y-3">
        {error && <p className="text-red-600">{error}</p>}
        {!profile && !error && <p className="text-gray-500">Loading...</p>}

        {profile && (
          <>
            <div className="w-20 h-20 rounded-full bg-blue-600 text-white text-3xl font-bold flex items-center justify-center mx-auto">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <h1 className="text-2xl font-bold">{profile.name}</h1>
            <p className="text-gray-500">@{profile.username}</p>
            {profile.bio && <p className="text-gray-700">{profile.bio}</p>}
          </>
        )}

        <Link to="/" className="inline-block text-sm text-blue-600 underline">Back to Baby</Link>
      </div>
    </div>
  )
}
