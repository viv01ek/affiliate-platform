import { NavLink, Outlet } from 'react-router-dom'

const tab = ({ isActive }) =>
  `px-3 py-1 rounded-full text-sm border ${
    isActive ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-gray-50'
  }`

export default function AdminLayout() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold mr-3">Admin</h1>
        <NavLink to="/admin" end className={tab}>Overview</NavLink>
        <NavLink to="/admin/products" className={tab}>Products</NavLink>
        <NavLink to="/admin/users" className={tab}>Users</NavLink>
      </div>
      <Outlet />
    </div>
  )
}
