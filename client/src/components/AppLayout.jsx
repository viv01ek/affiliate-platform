import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-5xl mx-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}
