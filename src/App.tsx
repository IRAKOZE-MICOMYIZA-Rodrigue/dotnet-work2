import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/auth/LoginPage'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import TrucksPage from './pages/admin/TrucksPage'
import DriversPage from './pages/admin/DriversPage'
import ManagersPage from './pages/admin/ManagersPage'
import TripsPage from './pages/admin/TripsPage'
import FuelLogsPage from './pages/admin/FuelLogsPage'
import AnalyticsPage from './pages/admin/AnalyticsPage'
import BudgetPage from './pages/admin/BudgetPage'
import AuditLogsPage from './pages/admin/AuditLogsPage'
import ManagerLayout from './components/manager/ManagerLayout'
import ManagerDashboard from './pages/manager/ManagerDashboard'
import ManagerTrucksPage from './pages/manager/ManagerTrucksPage'
import ManagerDriversPage from './pages/manager/ManagerDriversPage'
import ManagerReportsPage from './pages/manager/ManagerReportsPage'
import DriverLayout from './components/driver/DriverLayout'
import DriverDashboard from './pages/driver/DriverDashboard'
import DriverTrucksPage from './pages/driver/DriverTrucksPage'
import DriverTripsPage from './pages/driver/DriverTripsPage'
import DriverFuelLogsPage from './pages/driver/DriverFuelLogsPage'
import DriverProfilePage from './pages/driver/DriverProfilePage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />

        {/* Admin */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="trucks" element={<TrucksPage />} />
          <Route path="drivers" element={<DriversPage />} />
          <Route path="managers" element={<ManagersPage />} />
          <Route path="trips" element={<TripsPage />} />
          <Route path="fuel-logs" element={<FuelLogsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
        </Route>

        {/* Manager */}
        <Route path="/manager" element={
          <ProtectedRoute allowedRoles={['manager']}>
            <ManagerLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ManagerDashboard />} />
          <Route path="trucks" element={<ManagerTrucksPage />} />
          <Route path="drivers" element={<ManagerDriversPage />} />
          <Route path="trips" element={<TripsPage />} />
          <Route path="fuel-logs" element={<FuelLogsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="reports" element={<ManagerReportsPage />} />
        </Route>

        {/* Driver */}
        <Route path="/driver" element={
          <ProtectedRoute allowedRoles={['driver']}>
            <DriverLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DriverDashboard />} />
          <Route path="trucks" element={<DriverTrucksPage />} />
          <Route path="trips" element={<DriverTripsPage />} />
          <Route path="fuel-logs" element={<DriverFuelLogsPage />} />
          <Route path="profile" element={<DriverProfilePage />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
