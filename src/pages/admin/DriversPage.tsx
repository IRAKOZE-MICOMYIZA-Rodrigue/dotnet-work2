import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Plus, Trash2, KeyRound, MessageSquare,
  BarChart2, CheckCircle, XCircle, User,
  Star, AlertTriangle, Award
} from 'lucide-react'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import DriverForm from '../../components/admin/DriverForm'
import ResetPasswordForm from '../../components/admin/ResetPasswordForm'
import { driverService } from '../../services/driverService'
import type { Driver, DriverNote, DriverPerformance, CreateDriverDto } from '../../types'

type NoteCategory = 'Performance' | 'Warning' | 'Commendation'

const noteCategoryConfig: Record<NoteCategory, { variant: 'info' | 'danger' | 'success'; icon: React.ReactNode }> = {
  Performance: { variant: 'info', icon: <BarChart2 size={12} /> },
  Warning: { variant: 'danger', icon: <AlertTriangle size={12} /> },
  Commendation: { variant: 'success', icon: <Award size={12} /> },
}

const badgeVariant = (badge: string): 'success' | 'info' | 'warning' | 'danger' => {
  if (badge === 'Top Performer') return 'success'
  if (badge === 'Good') return 'info'
  if (badge === 'Average') return 'warning'
  return 'danger'
}

export default function DriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [performance, setPerformance] = useState<DriverPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deactivating, setDeactivating] = useState(false)

  // Modals
  const [createOpen, setCreateOpen] = useState(false)
  const [deactivateDriver, setDeactivateDriver] = useState<Driver | null>(null)
  const [resetDriver, setResetDriver] = useState<Driver | null>(null)
  const [notesDriver, setNotesDriver] = useState<Driver | null>(null)
  const [notes, setNotes] = useState<DriverNote[]>([])
  const [notesLoading, setNotesLoading] = useState(false)
  const [newNote, setNewNote] = useState('')
  const [noteCategory, setNoteCategory] = useState<NoteCategory>('Performance')
  const [addingNote, setAddingNote] = useState(false)
  const [perfDriver, setPerfDriver] = useState<Driver | null>(null)

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadDrivers = async () => {
    setLoading(true)
    try {
      const [driversData, perfData] = await Promise.all([
        driverService.getAll(),
        driverService.getPerformance().catch(() => []),
      ])
      setDrivers(driversData)
      setPerformance(perfData)
    } catch {
      showToast('Failed to load drivers', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadDrivers() }, [])

  const handleCreate = async (data: CreateDriverDto) => {
    setSaving(true)
    try {
      await driverService.create(data)
      showToast('Driver created successfully')
      setCreateOpen(false)
      loadDrivers()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to create driver', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async () => {
    if (!deactivateDriver) return
    setDeactivating(true)
    try {
      await driverService.deactivate(deactivateDriver.id)
      showToast('Driver deactivated successfully')
      setDeactivateDriver(null)
      loadDrivers()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to deactivate driver', 'error')
    } finally {
      setDeactivating(false)
    }
  }

  const handleResetPassword = async (password: string) => {
    if (!resetDriver) return
    setSaving(true)
    try {
      await driverService.resetPassword(resetDriver.id, password)
      showToast('Password reset successfully')
      setResetDriver(null)
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to reset password', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleOpenNotes = async (driver: Driver) => {
    setNotesDriver(driver)
    setNotesLoading(true)
    try {
      const data = await driverService.getNotes(driver.id)
      setNotes(data)
    } catch {
      showToast('Failed to load notes', 'error')
    } finally {
      setNotesLoading(false)
    }
  }

  const handleAddNote = async () => {
    if (!notesDriver || !newNote.trim()) return
    setAddingNote(true)
    try {
      const note = await driverService.addNote(notesDriver.id, newNote, noteCategory)
      setNotes(prev => [note, ...prev])
      setNewNote('')
      showToast('Note added successfully')
    } catch {
      showToast('Failed to add note', 'error')
    } finally {
      setAddingNote(false)
    }
  }

  const handleDeleteNote = async (noteId: number) => {
    try {
      await driverService.deleteNote(noteId)
      setNotes(prev => prev.filter(n => n.id !== noteId))
      showToast('Note deleted')
    } catch {
      showToast('Failed to delete note', 'error')
    }
  }

  const getDriverPerf = (driverId: number) =>
    performance.find(p => p.driverId === driverId)

  const activeDrivers = drivers.filter(d => d.isActive).length

  const columns = [
    {
      key: 'name', label: 'Driver',
      render: (d: Driver) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-sky-100 flex items-center justify-center shrink-0">
            <span className="text-sky-600 font-bold text-sm">
              {d.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-slate-900">{d.name}</p>
            <p className="text-xs text-slate-400">{d.email}</p>
          </div>
        </div>
      )
    },
    {
      key: 'assignedTrucks', label: 'Assigned Trucks',
      render: (d: Driver) => d.assignedTrucks.length > 0
        ? (
          <div className="flex flex-wrap gap-1">
            {d.assignedTrucks.map(t => (
              <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-600
                                       rounded-lg text-xs font-medium">{t}</span>
            ))}
          </div>
        )
        : <span className="text-slate-400 text-xs">No trucks assigned</span>
    },
    {
      key: 'performance', label: 'Performance',
      render: (d: Driver) => {
        const perf = getDriverPerf(d.id)
        if (!perf) return <span className="text-slate-400 text-xs">No data</span>
        return (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Star size={13} className="text-amber-400 fill-amber-400" />
              <span className="text-sm font-semibold text-slate-900">{perf.score}</span>
            </div>
            <Badge label={perf.badge} variant={badgeVariant(perf.badge)} />
          </div>
        )
      }
    },
    {
      key: 'isActive', label: 'Status',
      render: (d: Driver) => d.isActive
        ? <Badge label="Active" variant="success" />
        : <Badge label="Inactive" variant="danger" />
    },
    {
      key: 'actions', label: 'Actions',
      render: (d: Driver) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPerfDriver(d)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500
                       hover:bg-amber-50 transition-colors"
            title="Performance"
          >
            <BarChart2 size={15} />
          </button>
          <button
            onClick={() => handleOpenNotes(d)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-violet-500
                       hover:bg-violet-50 transition-colors"
            title="Notes"
          >
            <MessageSquare size={15} />
          </button>
          <button
            onClick={() => setResetDriver(d)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500
                       hover:bg-sky-50 transition-colors"
            title="Reset Password"
          >
            <KeyRound size={15} />
          </button>
          {d.isActive && (
            <button
              onClick={() => setDeactivateDriver(d)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500
                         hover:bg-red-50 transition-colors"
              title="Deactivate"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      )
    },
  ]

  const perfData = perfDriver ? getDriverPerf(perfDriver.id) : null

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
        title="Drivers"
        subtitle={`${activeDrivers} active drivers`}
        action={
          <Button icon={Plus} onClick={() => setCreateOpen(true)}>
            Add Driver
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Drivers', value: drivers.length, color: 'bg-sky-50 text-sky-700' },
          { label: 'Active', value: activeDrivers, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Inactive', value: drivers.length - activeDrivers, color: 'bg-red-50 text-red-700' },
          {
            label: 'Top Performers',
            value: performance.filter(p => p.badge === 'Top Performer' || p.badge === 'Good').length,
            color: 'bg-amber-50 text-amber-700'
          },
        ].map((s) => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={drivers}
          loading={loading}
          emptyMessage="No drivers found. Add your first driver."
        />
      </Card>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add New Driver">
        <DriverForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          loading={saving}
        />
      </Modal>

      {/* Deactivate Confirm */}
      <ConfirmDialog
        open={!!deactivateDriver}
        onClose={() => setDeactivateDriver(null)}
        onConfirm={handleDeactivate}
        loading={deactivating}
        title="Deactivate Driver"
        message={`Are you sure you want to deactivate "${deactivateDriver?.name}"? They will no longer be able to login.`}
      />

      {/* Reset Password Modal */}
      <Modal open={!!resetDriver} onClose={() => setResetDriver(null)} title="Reset Password" size="sm">
        {resetDriver && (
          <ResetPasswordForm
            driverName={resetDriver.name}
            onSubmit={handleResetPassword}
            onCancel={() => setResetDriver(null)}
            loading={saving}
          />
        )}
      </Modal>

      {/* Notes Modal */}
      <Modal
        open={!!notesDriver}
        onClose={() => { setNotesDriver(null); setNotes([]) }}
        title={`Notes - ${notesDriver?.name}`}
        size="lg"
      >
        <div className="space-y-4">
          {/* Add Note Form */}
          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <p className="text-sm font-medium text-slate-700">Add Note</p>
            <div className="flex gap-2">
              {(['Performance', 'Warning', 'Commendation'] as NoteCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setNoteCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    noteCategory === cat
                      ? 'bg-sky-500 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Write a note about this driver..."
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm
                         bg-white text-slate-900 placeholder-slate-400 outline-none
                         focus:ring-2 focus:ring-sky-400 focus:border-transparent resize-none"
            />
            <Button
              onClick={handleAddNote}
              loading={addingNote}
              disabled={!newNote.trim()}
              size="sm"
            >
              Add Note
            </Button>
          </div>

          {/* Notes List */}
          {notesLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notes.length === 0 ? (
            <p className="text-center text-slate-400 text-sm py-6">No notes yet</p>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {notes.map((note) => {
                const config = noteCategoryConfig[note.category as NoteCategory]
                return (
                  <div key={note.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge label={note.category} variant={config.variant} />
                        <span className="text-xs text-slate-400">
                          by {note.managerName} · {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">{note.note}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-slate-300 hover:text-red-400 transition-colors shrink-0"
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </Modal>

      {/* Performance Modal */}
      <Modal
        open={!!perfDriver}
        onClose={() => setPerfDriver(null)}
        title={`Performance - ${perfDriver?.name}`}
        size="md"
      >
        {perfData ? (
          <div className="space-y-4">
            {/* Score */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
              <div>
                <p className="text-sm text-slate-500">Overall Score</p>
                <p className="text-4xl font-bold text-slate-900 mt-1">{perfData.score}</p>
                <p className="text-xs text-slate-400 mt-0.5">out of 100</p>
              </div>
              <div className="text-right">
                <Badge label={perfData.badge} variant={badgeVariant(perfData.badge)} />
                <p className="text-sm text-slate-500 mt-2">Rank #{perfData.rank}</p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Logs', value: perfData.totalLogs },
                { label: 'Avg Mileage', value: `${perfData.avgMileage} km/L` },
                { label: 'Total Cost', value: `$${perfData.totalCost.toLocaleString()}` },
                { label: 'Suspicious', value: perfData.suspiciousCount,
                  color: perfData.suspiciousCount > 0 ? 'text-red-600' : 'text-emerald-600' },
              ].map((s) => (
                <div key={s.label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className={`text-lg font-bold mt-0.5 ${s.color || 'text-slate-900'}`}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Mileage Trend */}
            {perfData.mileageTrend?.length > 0 && (
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">Mileage Trend (6 months)</p>
                <div className="flex items-end gap-1.5 h-16">
                  {perfData.mileageTrend.map((m) => {
                    const max = Math.max(...perfData.mileageTrend.map(x => x.avgMileage))
                    const height = max > 0 ? (m.avgMileage / max) * 100 : 0
                    return (
                      <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full bg-sky-400 rounded-t-md transition-all"
                          style={{ height: `${height}%` }}
                          title={`${m.month}: ${m.avgMileage} km/L`}
                        />
                        <span className="text-xs text-slate-400">{m.month.slice(5)}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <User size={32} className="text-slate-300 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">No performance data available yet</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
