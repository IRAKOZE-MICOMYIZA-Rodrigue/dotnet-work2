import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2, History, Truck, CheckCircle, XCircle, Users } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import TruckForm from '../../components/admin/TruckForm'
import { truckService } from '../../services/truckService'
import { driverService } from '../../services/driverService'
import type { Truck as TruckType, AssignmentHistory, CreateTruckDto, Driver } from '../../types'

export default function TrucksPage() {
  const [trucks, setTrucks] = useState<TruckType[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [assigning, setAssigning] = useState(false)

  // Modals
  const [createOpen, setCreateOpen] = useState(false)
  const [editTruck, setEditTruck] = useState<TruckType | null>(null)
  const [deleteTruck, setDeleteTruck] = useState<TruckType | null>(null)
  const [historyTruck, setHistoryTruck] = useState<TruckType | null>(null)
  const [assignTruck, setAssignTruck] = useState<TruckType | null>(null)
  const [history, setHistory] = useState<AssignmentHistory[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [selectedDriverIds, setSelectedDriverIds] = useState<number[]>([])

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [trucksData, driversData] = await Promise.all([
        truckService.getAll(),
        driverService.getAll().catch(() => []),
      ])
      setTrucks(trucksData)
      setDrivers(driversData)
    } catch {
      showToast('Failed to load trucks', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleCreate = async (data: CreateTruckDto) => {
    setSaving(true)
    try {
      await truckService.create(data)
      showToast('Truck created successfully')
      setCreateOpen(false)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to create truck', 'error')
    } finally { setSaving(false) }
  }

  const handleUpdate = async (data: CreateTruckDto) => {
    if (!editTruck) return
    setSaving(true)
    try {
      await truckService.update(editTruck.id, data)
      showToast('Truck updated successfully')
      setEditTruck(null)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to update truck', 'error')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteTruck) return
    setDeleting(true)
    try {
      await truckService.delete(deleteTruck.id)
      showToast('Truck deleted successfully')
      setDeleteTruck(null)
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to delete truck', 'error')
    } finally { setDeleting(false) }
  }

  const handleViewHistory = async (truck: TruckType) => {
    setHistoryTruck(truck)
    setHistoryLoading(true)
    try {
      const data = await truckService.getAssignmentHistory(truck.id)
      setHistory(data)
    } catch {
      showToast('Failed to load history', 'error')
    } finally { setHistoryLoading(false) }
  }

  const openAssign = (truck: TruckType) => {
    setAssignTruck(truck)
    // Pre-select drivers already assigned to this truck
    const assignedDrivers = drivers
      .filter(d => d.assignedTrucks.includes(truck.code))
      .map(d => d.id)
    setSelectedDriverIds(assignedDrivers)
  }

  const handleAssign = async () => {
    if (!assignTruck) return
    setAssigning(true)
    try {
      await truckService.assignDrivers(assignTruck.id, { driverIds: selectedDriverIds })
      showToast(`Drivers assigned to ${assignTruck.code} successfully`)
      setAssignTruck(null)
      setSelectedDriverIds([])
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to assign drivers', 'error')
    } finally { setAssigning(false) }
  }

  const activeTrucks = trucks.filter(t => !t.isDeleted).length

  const columns = [
    {
      key: 'code', label: 'Truck Code',
      render: (t: TruckType) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-50 flex items-center justify-center">
            <Truck size={16} className="text-sky-500" />
          </div>
          <span className="font-semibold text-slate-900">{t.code}</span>
        </div>
      )
    },
    { key: 'model', label: 'Model' },
    { key: 'licensePlate', label: 'License Plate' },
    { key: 'currentOdometer', label: 'Odometer', render: (t: TruckType) => `${t.currentOdometer.toLocaleString()} km` },
    { key: 'tankCapacity', label: 'Tank', render: (t: TruckType) => `${t.tankCapacity}L` },
    {
      key: 'assignedDrivers', label: 'Assigned Drivers',
      render: (t: TruckType) => {
        const assigned = drivers.filter(d => d.assignedTrucks.includes(t.code))
        return assigned.length > 0
          ? <div className="flex flex-wrap gap-1">
              {assigned.map(d => (
                <span key={d.id} className="px-2 py-0.5 bg-sky-100 text-sky-700 rounded-lg text-xs font-medium">
                  {d.name}
                </span>
              ))}
            </div>
          : <span className="text-slate-400 text-xs">No drivers</span>
      }
    },
    {
      key: 'isDeleted', label: 'Status',
      render: (t: TruckType) => t.isDeleted
        ? <Badge label="Deleted" variant="danger" />
        : <Badge label="Active" variant="success" />
    },
    {
      key: 'actions', label: 'Actions',
      render: (t: TruckType) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setEditTruck(t)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-sky-50 transition-colors"
            title="Edit">
            <Pencil size={15} />
          </button>
          {!t.isDeleted && (
            <button onClick={() => openAssign(t)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 transition-colors"
              title="Assign Drivers">
              <Users size={15} />
            </button>
          )}
          <button onClick={() => handleViewHistory(t)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-violet-500 hover:bg-violet-50 transition-colors"
            title="Assignment History">
            <History size={15} />
          </button>
          {!t.isDeleted && (
            <button onClick={() => setDeleteTruck(t)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              title="Delete">
              <Trash2 size={15} />
            </button>
          )}
        </div>
      )
    },
  ]

  const historyColumns = [
    { key: 'driverName', label: 'Driver' },
    { key: 'assignedAt', label: 'Assigned', render: (h: AssignmentHistory) => new Date(h.assignedAt).toLocaleDateString() },
    { key: 'unassignedAt', label: 'Unassigned', render: (h: AssignmentHistory) => h.unassignedAt ? new Date(h.unassignedAt).toLocaleDateString() : '-' },
    {
      key: 'isActive', label: 'Status',
      render: (h: AssignmentHistory) => h.isActive
        ? <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-medium"><CheckCircle size={13} /> Active</div>
        : <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium"><XCircle size={13} /> Ended</div>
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

      <PageHeader title="Trucks" subtitle={`${activeTrucks} active trucks`}
        action={<Button icon={Plus} onClick={() => setCreateOpen(true)}>Add Truck</Button>} />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Trucks', value: trucks.length, color: 'bg-sky-50 text-sky-700' },
          { label: 'Active', value: activeTrucks, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Deleted', value: trucks.filter(t => t.isDeleted).length, color: 'bg-red-50 text-red-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <Card>
        <Table columns={columns} data={trucks} loading={loading} emptyMessage="No trucks found." />
      </Card>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add New Truck">
        <TruckForm onSubmit={handleCreate} onCancel={() => setCreateOpen(false)} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editTruck} onClose={() => setEditTruck(null)} title="Edit Truck">
        <TruckForm truck={editTruck} onSubmit={handleUpdate} onCancel={() => setEditTruck(null)} loading={saving} />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog open={!!deleteTruck} onClose={() => setDeleteTruck(null)}
        onConfirm={handleDelete} loading={deleting} title="Delete Truck"
        message={`Delete truck "${deleteTruck?.code}"? This cannot be undone.`} />

      {/* Assign Drivers Modal */}
      <Modal open={!!assignTruck} onClose={() => { setAssignTruck(null); setSelectedDriverIds([]) }}
        title={`Assign Drivers - ${assignTruck?.code}`} size="md">
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Select a driver to assign to this truck. One truck = one driver.
          </p>

          {/* Warning niba truck ifite driver kare */}
          {assignTruck && drivers.some(d => d.assignedTrucks.includes(assignTruck.code)) && (
            <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <span className="text-amber-600 text-xs font-medium">
                ⚠️ This truck already has a driver assigned:
                <strong> {drivers.find(d => d.assignedTrucks.includes(assignTruck.code))?.name}</strong>.
                Select a different driver to replace, or deselect all to unassign.
              </span>
            </div>
          )}

          {drivers.filter(d => d.isActive).length === 0 ? (
            <p className="text-center text-slate-400 py-6 text-sm">No active drivers found</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {drivers.filter(d => d.isActive).map(driver => {
                const isSelected = selectedDriverIds.includes(driver.id)
                const hasOtherTruck = driver.assignedTrucks.length > 0 &&
                  !driver.assignedTrucks.includes(assignTruck?.code || '')
                return (
                  <button key={driver.id}
                    onClick={() => {
                      if (hasOtherTruck) return
                      // Radio behavior - driver umwe gusa
                      setSelectedDriverIds(isSelected ? [] : [driver.id])
                    }}
                    disabled={hasOtherTruck}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                      hasOtherTruck
                        ? 'bg-slate-50 border-slate-100 opacity-50 cursor-not-allowed'
                        : isSelected
                          ? 'bg-sky-50 border-sky-300'
                          : 'bg-slate-50 border-slate-200 hover:border-sky-200'
                    }`}>
                    {/* Radio button style */}
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-sky-500' : 'border-slate-300'
                    }`}>
                      {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-sky-500" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">{driver.name}</p>
                      <p className="text-xs text-slate-400">{driver.email}</p>
                      {hasOtherTruck && (
                        <p className="text-xs text-amber-600 mt-0.5">
                          Already assigned to: {driver.assignedTrucks.join(', ')}
                        </p>
                      )}
                    </div>
                    {driver.assignedTrucks.includes(assignTruck?.code || '') && (
                      <span className="px-2 py-0.5 bg-sky-100 text-sky-700 rounded-lg text-xs font-medium">
                        Current
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}

          <div className="flex gap-3 pt-2 border-t border-slate-100">
            <Button onClick={handleAssign} loading={assigning} className="flex-1">
              {selectedDriverIds.length === 0
                ? 'Unassign Driver'
                : `Assign ${drivers.find(d => d.id === selectedDriverIds[0])?.name || ''}`
              }
            </Button>
            <Button variant="secondary" onClick={() => { setAssignTruck(null); setSelectedDriverIds([]) }}
              disabled={assigning} className="flex-1">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* History Modal */}
      <Modal open={!!historyTruck} onClose={() => { setHistoryTruck(null); setHistory([]) }}
        title={`Assignment History - ${historyTruck?.code}`} size="lg">
        <Table columns={historyColumns} data={history} loading={historyLoading}
          emptyMessage="No assignment history found" />
      </Modal>
    </div>
  )
}
