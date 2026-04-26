import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'

const pageTitles: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/trucks': 'Trucks',
  '/admin/drivers': 'Drivers',
  '/admin/managers': 'Managers',
  '/admin/trips': 'Trips',
  '/admin/fuel-logs': 'Fuel Logs',
  '/admin/analytics': 'Analytics',
  '/admin/budget': 'Budget',
  '/admin/audit-logs': 'Audit Logs',
}

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const pageTitle = pageTitles[location.pathname] || 'Admin'
  const sidebarWidth = collapsed ? 72 : 240

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <AdminSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main content - shifts right based on sidebar width */}
      <div
        className="transition-all duration-300"
        style={{ marginLeft: sidebarWidth }}
      >
        {/* Header */}
        <AdminHeader
          onMobileMenuToggle={() => setMobileOpen(!mobileOpen)}
          pageTitle={pageTitle}
        />

        {/* Page content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
