import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ShieldAlert, CheckCircle, XCircle, Eye,
  Download, Filter, AlertTriangle
} from 'lucide-react'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import Modal from '../../components/ui/Modal'
import { fuelLogService } from '../../services/fuelLogService'
import { truckService } from '../../services/truckService'
import { driverService } from '../../services/driverService'
import type { FuelLog, Truck, Driver } from '../../types'

type TabType = 'all' | 'suspicious'

const weatherIcons: Record<string, string> = {
  Sunny: '☀️', Rainy: '🌧️', Cold: '❄️', Hot: '🌡️', Windy: '💨'
}

const routeColors: Record<string, string> = {
  Highway: 'bg-emerald-100 text-emerald-700',
  Flat: 'bg-sky-100 text-sky-700',
  Hilly: 'bg-amber-100 text-amber-700',
  Mountain: 'bg-red-100 text-red-700',
  CityTraffic: 'bg-violet-100 text-violet-700',
  OffRoad: 'bg-slate-100 text-slate-700',
}

export default function FuelLogsPage() {
  const [logs, setLogs] = useState<FuelLog[]>([])
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewing, setReviewing] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('all')
  const [viewLog, setViewLog] = useState<FuelLog | null>(null)
  const [exporting, setExporting] = useState(false)

  // Filters
  const [filters, setFilters] = useState({
    truckId: '',
    driverId: '',
    fromDate: '',
    toDate: '',
  })
  const [showFilters, setShowFilters] = useState(false)

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const params = {
        truckId: filters.truckId ? Number(filters.truckId) : undefined,
        driverId: filters.driverId ? Number(filters.driverId) : undefined,
        fromDate: filters.fromDate || undefined,
        toDate: filters.toDate || undefined,
      }
      const [logsData, trucksData, driversData] = await Promise.all([
        activeTab === 'suspicious'
          ? fuelLogService.getSuspicious()
          : fuelLogService.getAll(params),
        truckService.getAll().catch(() => []),
        driverService.getAll().catch(() => []),
      ])
      setLogs(logsData)
      setTrucks(trucksData)
      setDrivers(driversData)
    } catch {
      showToast('Failed to load fuel logs', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [activeTab, filters])

  const handleReview = async (id: number) => {
    setReviewing(id)
    try {
      await fuelLogService.markAsReviewed(id)
      showToast('Fuel log marked as reviewed')
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to review log', 'error')
    } finally {
      setReviewing(null)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const blob = await fuelLogService.exportCsv({
        fromDate: filters.fromDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        toDate: filters.toDate || new Date().toISOString().split('T')[0],
        truckId: filters.truckId ? Number(filters.truckId) : undefined,
        driverId: filters.driverId ? Number(filters.driverId) : undefined,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `fuel-logs-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
      showToast('CSV exported successfully')
    } catch {
      showToast('Failed to export CSV', 'error')
    } finally {
      setExporting(false)
    }
  }

  const suspiciousCount = logs.filter(l => l.isSuspicious && !l.isReviewed).length

  const columns = [
    {
      key: 'date', label: 'Date',
      render: (l: FuelLog) => (
        <div>
          <p className="text-sm font-medium text-slate-900">
            {new Date(l.date).toLocaleDateString()}
          </p>
          <p className="text-xs text-slate-400">#{l.id}</p>
        </div>
      )
    },
    {
      key: 'truckCode', label: 'Truck',
      render: (l: FuelLog) => (
        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium">
          {l.truckCode}
        </span>
      )
    },
    { key: 'driverName', label: 'Driver' },
    {
      key: 'fuel', label: 'Fuel',
      render: (l: FuelLog) => (
        <div>
          <p className="text-sm font-semibold text-slate-900">{l.fuel}L</p>
          {l.expectedFuel && (
            <p className={`text-xs ${
              l.fuel > l.expectedFuel * 1.4 ? 'text-red-500' :
              l.fuel < l.expectedFuel * 0.5 ? 'text-amber-500' : 'text-slate-400'
            }`}>
              exp: {l.expectedFuel}L
            </p>
          )}
        </div>
      )
    },
    {
      key: 'mileage', label: 'Mileage',
      render: (l: FuelLog) => (
        <div>
          <p className="text-sm text-slate-900">{l.mileage} km/L</p>
          {l.adjustedMileage && l.adjustedMileage !== l.mileage && (
            <p className="text-xs text-sky-500">adj: {l.adjustedMileage}</p>
          )}
        </div>
      )
    },
    {
      key: 'cost', label: 'Cost',
      render: (l: FuelLog) => `$${l.cost}`
    },
    {
      key: 'routeType', label: 'Route',
      render: (l: FuelLog) => l.routeType
        ? <span className={`px-2 py-0.5 rounded-lg text-xs font-medium
                            ${routeColors[l.routeType] || 'bg-slate-100 text-slate-600'}`}>
            {l.routeType}
          </span>
        : <span className="text-slate-400 text-xs">-</span>
    },
    {
      key: 'isSuspicious', label: 'Status',
      render: (l: FuelLog) => {
        if (!l.isSuspicious) return <Badge label="Normal" variant="success" />
        if (l.isReviewed) return <Badge label="Reviewed" variant="default" />
        return <Badge label="Suspicious" variant="danger" />
      }
    },
    {
      key: 'actions', label: 'Actions',
      render: (l: FuelLog) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewLog(l)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500
                       hover:bg-sky-50 transition-colors"
            title="View Details"
          >
            <Eye size={15} />
          </button>
          {l.isSuspicious && !l.isReviewed && (
            <button
              onClick={() => handleReview(l.id)}
              disabled={reviewing === l.id}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500
                         hover:bg-emerald-50 transition-colors disabled:opacity-50"
              title="Mark as Reviewed"
            >
              {reviewing === l.id
                ? <div className="w-3.5 h-3.5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                : <CheckCircle size={15} />
              }
            </button>
          )}
        </div>
      )
    },
  ]

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm
                      font-medium flex items-center gap-2 ${
                        toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                      }`}
        >
          {toast.type === 'success' ? <CheckCircle size={16} /> : <XCircle size={16} />}
          {toast.msg}
        </motion.div>
      )}

      {/* Header */}
      <PageHeader
        title="Fuel Logs"
        subtitle={`${logs.length} records`}
        action={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              icon={Filter}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filters
            </Button>
            <Button
              variant="secondary"
              icon={Download}
              loading={exporting}
              onClick={handleExport}
            >
              Export CSV
            </Button>
          </div>
        }
      />

      {/* Suspicious Alert */}
      {suspiciousCount > 0 && activeTab === 'all' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 bg-red-50 border border-red-200
                     rounded-2xl text-red-700"
        >
          <ShieldAlert size={18} className="shrink-0" />
          <p className="text-sm font-medium">
            {suspiciousCount} suspicious log(s) need review.
          </p>
          <button
            onClick={() => setActiveTab('suspicious')}
            className="ml-auto text-sm font-semibold underline hover:no-underline"
          >
            Review now
          </button>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Logs', value: logs.length, color: 'bg-sky-50 text-sky-700' },
          { label: 'Total Fuel', value: `${logs.reduce((s, l) => s + l.fuel, 0).toLocaleString()}L`, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Total Cost', value: `$${logs.reduce((s, l) => s + l.cost, 0).toLocaleString()}`, color: 'bg-violet-50 text-violet-700' },
          { label: 'Suspicious', value: logs.filter(l => l.isSuspicious).length, color: 'bg-red-50 text-red-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Card title="Filters">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Truck</label>
                <select
                  value={filters.truckId}
                  onChange={e => setFilters(f => ({ ...f, truckId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm
                             bg-slate-50 outline-none focus:ring-2 focus:ring-sky-400"
                >
                  <option value="">All Trucks</option>
                  {trucks.map(t => (
                    <option key={t.id} value={t.id}>{t.code}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Driver</label>
                <select
                  value={filters.driverId}
                  onChange={e => setFilters(f => ({ ...f, driverId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm
                             bg-slate-50 outline-none focus:ring-2 focus:ring-sky-400"
                >
                  <option value="">All Drivers</option>
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">From Date</label>
                <input
                  type="date"
                  value={filters.fromDate}
                  onChange={e => setFilters(f => ({ ...f, fromDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm
                             bg-slate-50 outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">To Date</label>
                <input
                  type="date"
                  value={filters.toDate}
                  onChange={e => setFilters(f => ({ ...f, toDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm
                             bg-slate-50 outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFilters({ truckId: '', driverId: '', fromDate: '', toDate: '' })}
              >
                Clear Filters
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: 'All Logs' },
          { key: 'suspicious', label: `Suspicious${suspiciousCount > 0 ? ` (${suspiciousCount})` : ''}` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as TabType)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.key
                ? tab.key === 'suspicious'
                  ? 'bg-red-500 text-white shadow-sm'
                  : 'bg-sky-500 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={logs}
          loading={loading}
          emptyMessage={activeTab === 'suspicious' ? 'No suspicious logs found.' : 'No fuel logs found.'}
        />
      </Card>

      {/* View Log Modal */}
      <Modal
        open={!!viewLog}
        onClose={() => setViewLog(null)}
        title={`Fuel Log #${viewLog?.id}`}
        size="md"
      >
        {viewLog && (
          <div className="space-y-4">
            {/* Suspicious Alert */}
            {viewLog.isSuspicious && !viewLog.isReviewed && (
              <div className="flex items-start gap-3 p-3.5 bg-red-50 border border-red-200
                              rounded-xl text-red-700">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Suspicious Activity Detected</p>
                  <p className="text-xs mt-0.5 text-red-600">{viewLog.suspicionReason}</p>
                </div>
              </div>
            )}

            {viewLog.isReviewed && (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200
                              rounded-xl text-emerald-700 text-sm">
                <CheckCircle size={15} />
                This log has been reviewed
              </div>
            )}

            {/* Main Info */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Date', value: new Date(viewLog.date).toLocaleDateString() },
                { label: 'Truck', value: viewLog.truckCode },
                { label: 'Driver', value: viewLog.driverName },
                { label: 'Station', value: viewLog.stationName || 'Not specified' },
                { label: 'Fuel', value: `${viewLog.fuel}L` },
                { label: 'Expected Fuel', value: viewLog.expectedFuel ? `${viewLog.expectedFuel}L` : '-' },
                { label: 'Price/L', value: `$${viewLog.price}` },
                { label: 'Total Cost', value: `$${viewLog.cost}` },
                { label: 'Odometer', value: `${viewLog.odometer.toLocaleString()} km` },
                { label: 'Mileage', value: `${viewLog.mileage} km/L` },
                { label: 'Adj. Mileage', value: viewLog.adjustedMileage ? `${viewLog.adjustedMileage} km/L` : '-' },
                { label: 'Route Type', value: viewLog.routeType || '-' },
                { label: 'Cargo Weight', value: viewLog.cargoWeight ? `${viewLog.cargoWeight}t` : '-' },
                { label: 'Weather', value: viewLog.weatherCondition
                  ? `${weatherIcons[viewLog.weatherCondition] || ''} ${viewLog.weatherCondition}`
                  : '-'
                },
              ].map(item => (
                <div key={item.label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Fuel vs Expected visual */}
            {viewLog.expectedFuel && (
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-xs font-medium text-slate-600 mb-2">Fuel vs Expected</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>Actual: {viewLog.fuel}L</span>
                      <span>Expected: {viewLog.expectedFuel}L</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          viewLog.fuel > viewLog.expectedFuel * 1.4 ? 'bg-red-500' :
                          viewLog.fuel < viewLog.expectedFuel * 0.5 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min((viewLog.fuel / (viewLog.expectedFuel * 1.5)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Review Button */}
            {viewLog.isSuspicious && !viewLog.isReviewed && (
              <Button
                icon={CheckCircle}
                onClick={() => { handleReview(viewLog.id); setViewLog(null) }}
                loading={reviewing === viewLog.id}
                className="w-full"
              >
                Mark as Reviewed
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
