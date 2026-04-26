import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2, Eye, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import api from '../../services/api'
import type { FuelLog } from '../../types'

const schema = z.object({
  truckId: z.coerce.number().min(1, 'Select a truck'),
  tripId: z.coerce.number().optional(),
  date: z.string().min(1, 'Date is required'),
  fuel: z.coerce.number().min(0.1, 'Fuel must be greater than 0'),
  price: z.coerce.number().min(0.001, 'Price must be greater than 0'),
  odometer: z.coerce.number().min(0, 'Odometer must be positive'),
  stationName: z.string().optional(),
  cargoWeight: z.coerce.number().optional(),
  weatherCondition: z.string().optional(),
  routeType: z.string().optional(),
  routeDistanceKm: z.coerce.number().optional(),
  detourKm: z.coerce.number().optional(),
})

type FormData = z.infer<typeof schema>

const weatherOptions = ['Sunny', 'Rainy', 'Cold', 'Hot', 'Windy']
const routeOptions = ['Flat', 'Hilly', 'Mountain', 'Highway', 'CityTraffic', 'OffRoad']

export default function DriverFuelLogsPage() {
  const [logs, setLogs] = useState<FuelLog[]>([])
  const [trucks, setTrucks] = useState<any[]>([])
  const [trips, setTrips] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [editLog, setEditLog] = useState<FuelLog | null>(null)
  const [deleteLog, setDeleteLog] = useState<FuelLog | null>(null)
  const [viewLog, setViewLog] = useState<FuelLog | null>(null)

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const [logsRes, trucksRes, tripsRes] = await Promise.all([
        api.get('/fuellogs'),
        api.get('/trucks/assigned'),
        api.get('/trips/my-trips').catch(() => ({ data: [] })),
      ])
      setLogs(logsRes.data)
      setTrucks(trucksRes.data)
      setTrips(tripsRes.data.filter((t: any) => t.status === 'Active'))
    } catch { showToast('Failed to load data', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { loadData() }, [])

  const openCreate = () => {
    reset({ date: new Date().toISOString().split('T')[0] })
    setCreateOpen(true)
  }

  const openEdit = (log: FuelLog) => {
    setEditLog(log)
    reset({
      truckId: log.truckId,
      date: new Date(log.date).toISOString().split('T')[0],
      fuel: log.fuel,
      price: log.price,
      odometer: log.odometer,
      stationName: log.stationName || '',
      cargoWeight: log.cargoWeight || undefined,
      weatherCondition: log.weatherCondition || '',
      routeType: log.routeType || '',
      routeDistanceKm: log.routeDistanceKm || undefined,
      detourKm: log.detourKm || undefined,
    })
  }

  const handleCreate = async (data: FormData) => {
    setSaving(true)
    try {
      await api.post('/fuellogs', data)
      showToast('Fuel log created successfully')
      setCreateOpen(false)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || e.response?.data?.error || 'Failed to create', 'error')
    } finally { setSaving(false) }
  }

  const handleUpdate = async (data: FormData) => {
    if (!editLog) return
    setSaving(true)
    try {
      await api.put(`/fuellogs/${editLog.id}`, data)
      showToast('Fuel log updated successfully')
      setEditLog(null)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || e.response?.data?.error || 'Failed to update', 'error')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteLog) return
    setDeleting(true)
    try {
      await api.delete(`/fuellogs/${deleteLog.id}`)
      showToast('Fuel log deleted')
      setDeleteLog(null)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || e.response?.data?.error || 'Failed to delete', 'error')
    } finally { setDeleting(false) }
  }

  const inputClass = (hasError: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm bg-slate-50 text-slate-900
     placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-400
     focus:border-transparent transition-all
     ${hasError ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-sky-300'}`

  const FuelLogForm = ({ onSubmit, isEdit }: { onSubmit: (d: FormData) => void; isEdit?: boolean }) => (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Truck</label>
          <select {...register('truckId')} className={inputClass(!!errors.truckId)}>
            <option value="">Select truck...</option>
            {trucks.map(t => <option key={t.id} value={t.id}>{t.code} - {t.model}</option>)}
          </select>
          {errors.truckId && <p className="text-red-500 text-xs mt-1">{errors.truckId.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Date</label>
          <input {...register('date')} type="date" className={inputClass(!!errors.date)} />
          {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Fuel (L)</label>
          <input {...register('fuel')} type="number" step="0.1" placeholder="e.g. 80" className={inputClass(!!errors.fuel)} />
          {errors.fuel && <p className="text-red-500 text-xs mt-1">{errors.fuel.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Price per L ($)</label>
          <input {...register('price')} type="number" step="0.001" placeholder="e.g. 1.45" className={inputClass(!!errors.price)} />
          {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Odometer (km)</label>
          <input {...register('odometer')} type="number" placeholder="e.g. 52350" className={inputClass(!!errors.odometer)} />
          {errors.odometer && <p className="text-red-500 text-xs mt-1">{errors.odometer.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Station Name</label>
          <input {...register('stationName')} placeholder="e.g. Total Kigali" className={inputClass(false)} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Route Type</label>
          <select {...register('routeType')} className={inputClass(false)}>
            <option value="">Select route...</option>
            {routeOptions.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Weather</label>
          <select {...register('weatherCondition')} className={inputClass(false)}>
            <option value="">Select weather...</option>
            {weatherOptions.map(w => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Route Distance (km)</label>
          <input {...register('routeDistanceKm')} type="number" placeholder="e.g. 500" className={inputClass(false)} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Cargo Weight (t)</label>
          <input {...register('cargoWeight')} type="number" step="0.1" placeholder="e.g. 20" className={inputClass(false)} />
        </div>
      </div>
      {trips.length > 0 && (
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Link to Active Trip (optional)</label>
          <select {...register('tripId')} className={inputClass(false)}>
            <option value="">No trip</option>
            {trips.map(t => <option key={t.id} value={t.id}>#{t.id} - {t.origin} → {t.destination}</option>)}
          </select>
        </div>
      )}
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={saving} className="flex-1">
          {isEdit ? 'Update Log' : 'Create Log'}
        </Button>
        <Button type="button" variant="secondary" onClick={() => { setCreateOpen(false); setEditLog(null) }}
          disabled={saving} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  )

  const columns = [
    {
      key: 'date', label: 'Date',
      render: (l: FuelLog) => (
        <div>
          <p className="text-sm font-medium">{new Date(l.date).toLocaleDateString()}</p>
          <p className="text-xs text-slate-400">#{l.id}</p>
        </div>
      )
    },
    { key: 'truckCode', label: 'Truck', render: (l: FuelLog) => (
      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium">{l.truckCode}</span>
    )},
    { key: 'fuel', label: 'Fuel', render: (l: FuelLog) => (
      <div>
        <p className="text-sm font-semibold">{l.fuel}L</p>
        {l.expectedFuel && (
          <p className={`text-xs ${l.fuel > l.expectedFuel * 1.4 ? 'text-red-500' : 'text-slate-400'}`}>
            exp: {l.expectedFuel}L
          </p>
        )}
      </div>
    )},
    { key: 'mileage', label: 'Mileage', render: (l: FuelLog) => `${l.mileage} km/L` },
    { key: 'cost', label: 'Cost', render: (l: FuelLog) => `$${l.cost}` },
    {
      key: 'isSuspicious', label: 'Status',
      render: (l: FuelLog) => {
        if (!l.isSuspicious) return <Badge label="Normal" variant="success" />
        if (l.isReviewed) return <Badge label="Reviewed" variant="default" />
        return <Badge label="Flagged" variant="danger" />
      }
    },
    {
      key: 'actions', label: 'Actions',
      render: (l: FuelLog) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setViewLog(l)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-sky-50 transition-colors">
            <Eye size={15} />
          </button>
          {!l.isReviewed && (
            <button onClick={() => openEdit(l)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 transition-colors">
              <Pencil size={15} />
            </button>
          )}
          {!l.isReviewed && (
            <button onClick={() => setDeleteLog(l)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
              <Trash2 size={15} />
            </button>
          )}
        </div>
      )
    },
  ]

  return (
    <div className="space-y-6">
      {toast && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium
                      flex items-center gap-2 ${toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
          {toast.type === 'success' ? <CheckCircle size={16} /> : <XCircle size={16} />}
          {toast.msg}
        </motion.div>
      )}

      <PageHeader title="Fuel Logs" subtitle={`${logs.length} records`}
        action={<Button icon={Plus} onClick={openCreate}>Add Fuel Log</Button>} />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Logs', value: logs.length, color: 'bg-sky-50 text-sky-700' },
          { label: 'Total Fuel', value: `${logs.reduce((s, l) => s + l.fuel, 0).toFixed(0)}L`, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Total Cost', value: `$${logs.reduce((s, l) => s + l.cost, 0).toFixed(0)}`, color: 'bg-violet-50 text-violet-700' },
          { label: 'Flagged', value: logs.filter(l => l.isSuspicious && !l.isReviewed).length, color: 'bg-red-50 text-red-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-xs mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <Card>
        <Table columns={columns} data={logs} loading={loading} emptyMessage="No fuel logs yet. Add your first log!" />
      </Card>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Fuel Log" size="lg">
        <FuelLogForm onSubmit={handleCreate} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editLog} onClose={() => setEditLog(null)} title="Edit Fuel Log" size="lg">
        <FuelLogForm onSubmit={handleUpdate} isEdit />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog open={!!deleteLog} onClose={() => setDeleteLog(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Delete Fuel Log"
        message={`Delete fuel log #${deleteLog?.id}? This cannot be undone.`} />

      {/* View Modal */}
      <Modal open={!!viewLog} onClose={() => setViewLog(null)} title={`Fuel Log #${viewLog?.id}`} size="md">
        {viewLog && (
          <div className="space-y-4">
            {viewLog.isSuspicious && !viewLog.isReviewed && (
              <div className="flex items-start gap-3 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-700">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">This log has been flagged</p>
                  <p className="text-xs mt-0.5">{viewLog.suspicionReason}</p>
                </div>
              </div>
            )}
            {viewLog.isReviewed && (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm">
                <CheckCircle size={15} /> Reviewed by manager
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Date', value: new Date(viewLog.date).toLocaleDateString() },
                { label: 'Truck', value: viewLog.truckCode },
                { label: 'Fuel', value: `${viewLog.fuel}L` },
                { label: 'Expected', value: viewLog.expectedFuel ? `${viewLog.expectedFuel}L` : '-' },
                { label: 'Price/L', value: `$${viewLog.price}` },
                { label: 'Total Cost', value: `$${viewLog.cost}` },
                { label: 'Odometer', value: `${viewLog.odometer?.toLocaleString()} km` },
                { label: 'Mileage', value: `${viewLog.mileage} km/L` },
                { label: 'Adj. Mileage', value: viewLog.adjustedMileage ? `${viewLog.adjustedMileage} km/L` : '-' },
                { label: 'Station', value: viewLog.stationName || '-' },
                { label: 'Route', value: viewLog.routeType || '-' },
                { label: 'Weather', value: viewLog.weatherCondition || '-' },
                { label: 'Cargo', value: viewLog.cargoWeight ? `${viewLog.cargoWeight}t` : '-' },
                { label: 'Distance', value: viewLog.routeDistanceKm ? `${viewLog.routeDistanceKm} km` : '-' },
              ].map(item => (
                <div key={item.label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
