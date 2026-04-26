import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Plus, Play, CheckCircle2, XCircle, Eye,
  Fuel, MapPin, AlertTriangle, CheckCircle
} from 'lucide-react'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import TripForm from '../../components/admin/TripForm'
import { tripService } from '../../services/tripService'
import { truckService } from '../../services/truckService'
import { driverService } from '../../services/driverService'
import type { Trip, Truck, Driver, CreateTripDto, TripStatus } from '../../types'

const statusConfig: Record<TripStatus, { variant: 'info' | 'warning' | 'success' | 'danger' | 'default'; label: string }> = {
  Planned:   { variant: 'info',    label: 'Planned' },
  Active:    { variant: 'warning', label: 'Active' },
  Completed: { variant: 'success', label: 'Completed' },
  Cancelled: { variant: 'danger',  label: 'Cancelled' },
}

const alertConfig = {
  OK:       { color: 'text-emerald-600 bg-emerald-50', label: 'OK' },
  Warning:  { color: 'text-amber-600 bg-amber-50',    label: 'Warning' },
  Exceeded: { color: 'text-red-600 bg-red-50',        label: 'Exceeded' },
}

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([])
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  // Modals
  const [createOpen, setCreateOpen] = useState(false)
  const [viewTrip, setViewTrip] = useState<Trip | null>(null)
  const [cancelTrip, setCancelTrip] = useState<Trip | null>(null)
  const [filterStatus, setFilterStatus] = useState<TripStatus | 'All'>('All')

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [tripsData, trucksData, driversData] = await Promise.all([
        tripService.getAll(),
        truckService.getAll().catch(() => []),
        driverService.getAll().catch(() => []),
      ])
      setTrips(tripsData)
      setTrucks(trucksData)
      setDrivers(driversData)
    } catch {
      showToast('Failed to load data', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleCreate = async (data: CreateTripDto) => {
    setSaving(true)
    try {
      await tripService.create(data)
      showToast('Trip created successfully')
      setCreateOpen(false)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to create trip', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleActivate = async (trip: Trip) => {
    setActionLoading(true)
    try {
      await tripService.activate(trip.id)
      showToast(`Trip ${trip.id} activated`)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to activate trip', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleComplete = async (trip: Trip) => {
    setActionLoading(true)
    try {
      await tripService.complete(trip.id)
      showToast(`Trip ${trip.id} completed`)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to complete trip', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!cancelTrip) return
    setActionLoading(true)
    try {
      await tripService.cancel(cancelTrip.id)
      showToast('Trip cancelled')
      setCancelTrip(null)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to cancel trip', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const filtered = filterStatus === 'All'
    ? trips
    : trips.filter(t => t.status === filterStatus)

  const columns = [
    {
      key: 'id', label: 'Trip',
      render: (t: Trip) => (
        <div>
          <p className="font-semibold text-slate-900">#{t.id}</p>
          <div className="flex items-center gap-1 mt-0.5">
            <MapPin size={11} className="text-slate-400" />
            <p className="text-xs text-slate-400">{t.origin} → {t.destination}</p>
          </div>
        </div>
      )
    },
    {
      key: 'truckCode', label: 'Truck',
      render: (t: Trip) => (
        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium">
          {t.truckCode}
        </span>
      )
    },
    { key: 'driverName', label: 'Driver' },
    {
      key: 'startDate', label: 'Date',
      render: (t: Trip) => (
        <div>
          <p className="text-sm">{new Date(t.startDate).toLocaleDateString()}</p>
          {t.endDate && (
            <p className="text-xs text-slate-400">→ {new Date(t.endDate).toLocaleDateString()}</p>
          )}
        </div>
      )
    },
    {
      key: 'fuelAllocation', label: 'Fuel Allocation',
      render: (t: Trip) => (
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-slate-500">{t.fuelUsed}L / {t.fuelAllocation}L</span>
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded-md
                             ${alertConfig[t.alertLevel].color}`}>
              {t.usagePercent}%
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${
                t.alertLevel === 'Exceeded' ? 'bg-red-500' :
                t.alertLevel === 'Warning' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(t.usagePercent, 100)}%` }}
            />
          </div>
        </div>
      )
    },
    {
      key: 'status', label: 'Status',
      render: (t: Trip) => <Badge label={statusConfig[t.status].label} variant={statusConfig[t.status].variant} />
    },
    {
      key: 'actions', label: 'Actions',
      render: (t: Trip) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewTrip(t)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-sky-50 transition-colors"
            title="View Details"
          >
            <Eye size={15} />
          </button>
          {t.status === 'Planned' && (
            <button
              onClick={() => handleActivate(t)}
              disabled={actionLoading}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 transition-colors"
              title="Activate"
            >
              <Play size={15} />
            </button>
          )}
          {t.status === 'Active' && (
            <button
              onClick={() => handleComplete(t)}
              disabled={actionLoading}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 transition-colors"
              title="Complete"
            >
              <CheckCircle2 size={15} />
            </button>
          )}
          {(t.status === 'Planned' || t.status === 'Active') && (
            <button
              onClick={() => setCancelTrip(t)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              title="Cancel"
            >
              <XCircle size={15} />
            </button>
          )}
        </div>
      )
    },
  ]

  const stats = [
    { label: 'Total Trips', value: trips.length, color: 'bg-sky-50 text-sky-700' },
    { label: 'Active', value: trips.filter(t => t.status === 'Active').length, color: 'bg-amber-50 text-amber-700' },
    { label: 'Completed', value: trips.filter(t => t.status === 'Completed').length, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Planned', value: trips.filter(t => t.status === 'Planned').length, color: 'bg-violet-50 text-violet-700' },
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
        title="Trips"
        subtitle={`${trips.filter(t => t.status === 'Active').length} active trips`}
        action={
          <Button icon={Plus} onClick={() => setCreateOpen(true)}>
            New Trip
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['All', 'Planned', 'Active', 'Completed', 'Cancelled'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
              filterStatus === s
                ? 'bg-sky-500 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={filtered}
          loading={loading}
          emptyMessage="No trips found."
        />
      </Card>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create New Trip" size="lg">
        <TripForm
          trucks={trucks}
          drivers={drivers}
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          loading={saving}
        />
      </Modal>

      {/* Cancel Confirm */}
      <ConfirmDialog
        open={!!cancelTrip}
        onClose={() => setCancelTrip(null)}
        onConfirm={handleCancel}
        loading={actionLoading}
        title="Cancel Trip"
        message={`Cancel trip #${cancelTrip?.id} (${cancelTrip?.origin} → ${cancelTrip?.destination})?`}
      />

      {/* View Trip Modal */}
      <Modal
        open={!!viewTrip}
        onClose={() => setViewTrip(null)}
        title={`Trip #${viewTrip?.id} - ${viewTrip?.origin} → ${viewTrip?.destination}`}
        size="lg"
      >
        {viewTrip && (
          <div className="space-y-5">
            {/* Alert Banner */}
            {viewTrip.alertLevel !== 'OK' && (
              <div className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium
                              ${viewTrip.alertLevel === 'Exceeded'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}>
                <AlertTriangle size={16} className="shrink-0" />
                {viewTrip.alertMessage}
              </div>
            )}

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Truck', value: viewTrip.truckCode },
                { label: 'Driver', value: viewTrip.driverName },
                { label: 'Start Date', value: new Date(viewTrip.startDate).toLocaleDateString() },
                { label: 'End Date', value: viewTrip.endDate ? new Date(viewTrip.endDate).toLocaleDateString() : 'Ongoing' },
                { label: 'Status', value: viewTrip.status },
                { label: 'Fuel Allocation', value: `${viewTrip.fuelAllocation}L` },
              ].map(item => (
                <div key={item.label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Fuel Progress */}
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-slate-700">Fuel Usage</p>
                <span className={`text-sm font-bold ${
                  viewTrip.alertLevel === 'Exceeded' ? 'text-red-600' :
                  viewTrip.alertLevel === 'Warning' ? 'text-amber-600' : 'text-emerald-600'
                }`}>
                  {viewTrip.usagePercent}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    viewTrip.alertLevel === 'Exceeded' ? 'bg-red-500' :
                    viewTrip.alertLevel === 'Warning' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(viewTrip.usagePercent, 100)}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-slate-500">
                <span>Used: {viewTrip.fuelUsed}L</span>
                <span>Remaining: {viewTrip.fuelRemaining}L</span>
                <span>Allocated: {viewTrip.fuelAllocation}L</span>
              </div>
            </div>

            {/* Fuel Logs */}
            {viewTrip.fuelLogs?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-slate-900 mb-3">
                  Fuel Logs ({viewTrip.fuelLogs.length})
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {viewTrip.fuelLogs.map((log) => (
                    <div key={log.id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center">
                          <Fuel size={14} className="text-sky-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{log.fuel}L</p>
                          <p className="text-xs text-slate-400">
                            {new Date(log.date).toLocaleDateString()}
                            {log.stationName && ` · ${log.stationName}`}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-slate-900">${log.cost}</p>
                        {log.isSuspicious && (
                          <Badge label="Suspicious" variant="danger" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewTrip.notes && (
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">Notes</p>
                <p className="text-sm text-slate-700">{viewTrip.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
