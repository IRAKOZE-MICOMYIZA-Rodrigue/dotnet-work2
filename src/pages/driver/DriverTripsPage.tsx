import { useEffect, useState } from 'react'
import { MapPin, Fuel, AlertTriangle, Play, CheckCircle2, Loader2 } from 'lucide-react'
import { Badge, Card, PageHeader } from '../../components/ui'
import { tripService } from '../../services/tripService'
import Modal from '../../components/ui/Modal'
import { motion } from 'framer-motion'
import type { Trip, TripStatus } from '../../types'

const statusConfig: Record<TripStatus, { variant: 'info' | 'warning' | 'success' | 'danger' | 'default' }> = {
  Planned:   { variant: 'info' },
  Active:    { variant: 'warning' },
  Completed: { variant: 'success' },
  Cancelled: { variant: 'danger' },
}

const alertConfig = {
  OK:       { bar: 'bg-emerald-500', text: 'text-emerald-600' },
  Warning:  { bar: 'bg-amber-500',   text: 'text-amber-600' },
  Exceeded: { bar: 'bg-red-500',     text: 'text-red-600' },
}

export default function DriverTripsPage() {
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [viewTrip, setViewTrip] = useState<Trip | null>(null)
  const [filter, setFilter] = useState<TripStatus | 'All'>('All')
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadTrips = () => {
    setLoading(true)
    tripService.getMyTrips()
      .then(setTrips)
      .catch(() => showToast('Failed to load trips', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadTrips() }, [])

  const handleStart = async (trip: Trip) => {
    setActionLoading(trip.id)
    try {
      await tripService.startMyTrip(trip.id)
      showToast(`Trip #${trip.id} started! You can now add fuel logs.`)
      loadTrips()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to start trip', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handleComplete = async (trip: Trip) => {
    setActionLoading(trip.id)
    try {
      await tripService.completeMyTrip(trip.id)
      showToast(`Trip #${trip.id} completed!`)
      loadTrips()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to complete trip', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const filtered = filter === 'All' ? trips : trips.filter(t => t.status === filter)
  const activeTrip = trips.find(t => t.status === 'Active')

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm
                      font-medium flex items-center gap-2 ${
                        toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                      }`}>
          {toast.msg}
        </motion.div>
      )}

      <PageHeader title="My Trips" subtitle={`${trips.length} total trips`} />

      {/* Active Trip Banner */}
      {activeTrip && (
        <div className={`p-4 rounded-2xl border ${
          activeTrip.alertLevel === 'Exceeded' ? 'bg-red-50 border-red-200' :
          activeTrip.alertLevel === 'Warning' ? 'bg-amber-50 border-amber-200' :
          'bg-sky-50 border-sky-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="font-semibold text-slate-900 text-sm">Active Trip</p>
            </div>
            <Badge label={activeTrip.alertLevel} variant={
              activeTrip.alertLevel === 'Exceeded' ? 'danger' :
              activeTrip.alertLevel === 'Warning' ? 'warning' : 'success'
            } />
          </div>
          <div className="flex items-center gap-1.5 mb-3">
            <MapPin size={13} className="text-slate-400" />
            <p className="text-sm text-slate-700 font-medium">
              {activeTrip.origin} → {activeTrip.destination}
            </p>
          </div>
          <div className="mb-1.5 flex justify-between text-xs text-slate-500">
            <span>Used: {activeTrip.fuelUsed}L</span>
            <span className={`font-semibold ${alertConfig[activeTrip.alertLevel].text}`}>
              {activeTrip.usagePercent}%
            </span>
            <span>Allocated: {activeTrip.fuelAllocation}L</span>
          </div>
          <div className="w-full bg-white/60 rounded-full h-2">
            <div className={`h-2 rounded-full ${alertConfig[activeTrip.alertLevel].bar}`}
              style={{ width: `${Math.min(activeTrip.usagePercent, 100)}%` }} />
          </div>
          <p className="text-xs text-slate-500 mt-2">{activeTrip.alertMessage}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: trips.length, color: 'bg-sky-50 text-sky-700' },
          { label: 'Active', value: trips.filter(t => t.status === 'Active').length, color: 'bg-amber-50 text-amber-700' },
          { label: 'Completed', value: trips.filter(t => t.status === 'Completed').length, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Planned', value: trips.filter(t => t.status === 'Planned').length, color: 'bg-violet-50 text-violet-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {(['All', 'Planned', 'Active', 'Completed', 'Cancelled'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
              filter === s
                ? 'bg-sky-500 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {/* Trips List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <MapPin size={40} className="mb-3 text-slate-300" />
            <p className="text-sm">No trips found</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(trip => (
            <button key={trip.id} onClick={() => setViewTrip(trip)}
              className="w-full text-left bg-white rounded-2xl p-4 shadow-sm border border-slate-100
                         hover:shadow-md hover:border-sky-200 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-400">#{trip.id}</span>
                    <Badge label={statusConfig[trip.status].variant === 'warning' ? 'Active' : trip.status}
                      variant={statusConfig[trip.status].variant} />
                    {trip.alertLevel !== 'OK' && (
                      <Badge label={trip.alertLevel} variant={trip.alertLevel === 'Exceeded' ? 'danger' : 'warning'} />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={13} className="text-slate-400 shrink-0" />
                    <p className="font-semibold text-slate-900">{trip.origin} → {trip.destination}</p>
                  </div>
                  <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-400">
                    <span>{trip.truckCode}</span>
                    <span>{new Date(trip.startDate).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-slate-900">{trip.fuelUsed}L</p>
                  <p className="text-xs text-slate-400">of {trip.fuelAllocation}L</p>
                  <p className={`text-xs font-semibold mt-0.5 ${alertConfig[trip.alertLevel].text}`}>
                    {trip.usagePercent}%
                  </p>
                </div>
              </div>
              {/* Progress */}
              <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5">
                <div className={`h-1.5 rounded-full ${alertConfig[trip.alertLevel].bar}`}
                  style={{ width: `${Math.min(trip.usagePercent, 100)}%` }} />
              </div>

              {/* Action Buttons */}
              {(trip.status === 'Planned' || trip.status === 'Active') && (
                <div className="mt-3 flex gap-2" onClick={e => e.stopPropagation()}>
                  {trip.status === 'Planned' && (
                    <button
                      onClick={() => handleStart(trip)}
                      disabled={actionLoading === trip.id}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl
                                 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold
                                 transition-all disabled:opacity-60"
                    >
                      {actionLoading === trip.id
                        ? <Loader2 size={14} className="animate-spin" />
                        : <Play size={14} />
                      }
                      Start Trip
                    </button>
                  )}
                  {trip.status === 'Active' && (
                    <button
                      onClick={() => handleComplete(trip)}
                      disabled={actionLoading === trip.id}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl
                                 bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold
                                 transition-all disabled:opacity-60"
                    >
                      {actionLoading === trip.id
                        ? <Loader2 size={14} className="animate-spin" />
                        : <CheckCircle2 size={14} />
                      }
                      Complete Trip
                    </button>
                  )}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Trip Detail Modal */}
      <Modal open={!!viewTrip} onClose={() => setViewTrip(null)}
        title={`Trip #${viewTrip?.id} - ${viewTrip?.origin} → ${viewTrip?.destination}`} size="lg">
        {viewTrip && (
          <div className="space-y-4">
            {viewTrip.alertLevel !== 'OK' && (
              <div className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${
                viewTrip.alertLevel === 'Exceeded'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                <AlertTriangle size={16} className="shrink-0" />
                {viewTrip.alertMessage}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Truck', value: viewTrip.truckCode },
                { label: 'Status', value: viewTrip.status },
                { label: 'Start Date', value: new Date(viewTrip.startDate).toLocaleDateString() },
                { label: 'End Date', value: viewTrip.endDate ? new Date(viewTrip.endDate).toLocaleDateString() : 'Ongoing' },
                { label: 'Allocated', value: `${viewTrip.fuelAllocation}L` },
                { label: 'Used', value: `${viewTrip.fuelUsed}L` },
              ].map(item => (
                <div key={item.label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Fuel Progress */}
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="flex justify-between mb-2">
                <p className="text-sm font-medium text-slate-700">Fuel Usage</p>
                <span className={`text-sm font-bold ${alertConfig[viewTrip.alertLevel].text}`}>
                  {viewTrip.usagePercent}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div className={`h-3 rounded-full ${alertConfig[viewTrip.alertLevel].bar}`}
                  style={{ width: `${Math.min(viewTrip.usagePercent, 100)}%` }} />
              </div>
              <div className="flex justify-between mt-2 text-xs text-slate-500">
                <span>Used: {viewTrip.fuelUsed}L</span>
                <span>Remaining: {viewTrip.fuelRemaining}L</span>
              </div>
            </div>

            {/* Fuel Logs */}
            {viewTrip.fuelLogs?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-slate-900 mb-2">
                  Fuel Logs ({viewTrip.fuelLogs.length})
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {viewTrip.fuelLogs.map((log: any) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center">
                          <Fuel size={14} className="text-sky-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{log.fuel}L</p>
                          <p className="text-xs text-slate-400">
                            {new Date(log.date).toLocaleDateString()}
                            {log.stationName && ` · ${log.stationName}`}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-medium">${log.cost}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
