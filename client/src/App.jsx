import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Discover from './pages/Discover.jsx'
import Settings from './pages/Settings.jsx'
import CreateLink from './pages/CreateLink.jsx'
import PublicProfile from './pages/PublicProfile.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AppLayout from './components/AppLayout.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/u/:username" element={<PublicProfile />} />
      <Route path="/products/:id" element={<ProductDetail />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Discover />} />
        <Route path="/create" element={<CreateLink />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
