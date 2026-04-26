import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Search, Menu } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import ManagerSidebar from './ManagerSidebar'

const pageTitles: Record<string, string> = {
  '/manager/dashboard': 'Dashboard',
  '/manager/trucks': 'Trucks',
  '/manager/drivers': 'Drivers',
  '/manager/trips': 'Trips',
  '/manager/fuel-logs': 'Fuel Logs',
  '/manager/analytics': 'Analytics',
  '/manager/budget': 'Budget',
  '/manager/reports': 'Reports',
}

export default function ManagerLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const { user } = useAuthStore()

  const pageTitle = pageTitles[location.pathname] || 'Manager'
  const sidebarWidth = collapsed ? 72 : 240

  return (
    <div className="min-h-screen bg-slate-50">
      <ManagerSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)} />
      )}

      <div className="transition-all duration-300" style={{ marginLeft: sidebarWidth }}>
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center
                           justify-between px-6 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100">
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">{pageTitle}</h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200
                            rounded-xl px-3 py-2 w-52 focus-within:ring-2 focus-within:ring-sky-400
                            focus-within:border-transparent transition-all">
              <Search size={15} className="text-slate-400 shrink-0" />
              <input type="text" placeholder="Search..."
                className="bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none w-full" />
            </div>

            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-slate-900 leading-tight">{user?.name}</p>
                <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
