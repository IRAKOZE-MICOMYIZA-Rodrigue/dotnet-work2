import { useAuthStore } from '../store/authStore'
import { useNavigate } from 'react-router-dom'

export function AdminDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">👑</div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-500 mt-2">Welcome, {user?.name}</p>
        <button onClick={handleLogout}
          className="mt-6 px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600">
          Logout
        </button>
      </div>
    </div>
  )
}

export function ManagerDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">📊</div>
        <h1 className="text-2xl font-bold text-slate-900">Manager Dashboard</h1>
        <p className="text-slate-500 mt-2">Welcome, {user?.name}</p>
        <button onClick={handleLogout}
          className="mt-6 px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600">
          Logout
        </button>
      </div>
    </div>
  )
}

export function DriverDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🚛</div>
        <h1 className="text-2xl font-bold text-slate-900">Driver Dashboard</h1>
        <p className="text-slate-500 mt-2">Welcome, {user?.name}</p>
        <button onClick={handleLogout}
          className="mt-6 px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600">
          Logout
        </button>
      </div>
    </div>
  )
}
