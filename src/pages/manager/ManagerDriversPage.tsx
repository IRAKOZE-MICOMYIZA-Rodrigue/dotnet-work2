import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, BarChart2, Star, CheckCircle, XCircle } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import Modal from '../../components/ui/Modal'
import { driverService } from '../../services/driverService'
import type { Driver, DriverNote, DriverPerformance } from '../../types'

type NoteCategory = 'Performance' | 'Warning' | 'Commendation'

const noteCategoryConfig: Record<NoteCategory, { variant: 'info' | 'danger' | 'success' }> = {
  Performance: { variant: 'info' },
  Warning: { variant: 'danger' },
  Commendation: { variant: 'success' },
}

const badgeVariant = (badge: string): 'success' | 'info' | 'warning' | 'danger' => {
  if (badge === 'Top Performer') return 'success'
  if (badge === 'Good') return 'info'
  if (badge === 'Average') return 'warning'
  return 'danger'
}

export default function ManagerDriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [performance, setPerformance] = useState<DriverPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [notesDriver, setNotesDriver] = useState<Driver | null>(null)
  const [notes, setNotes] = useState<DriverNote[]>([])
  const [notesLoading, setNotesLoading] = useState(false)
  const [newNote, setNewNote] = useState('')
  const [noteCategory, setNoteCategory] = useState<NoteCategory>('Performance')
  const [addingNote, setAddingNote] = useState(false)
  const [perfDriver, setPerfDriver] = useState<Driver | null>(null)

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    Promise.all([driverService.getAll(), driverService.getPerformance().catch(() => [])])
      .then(([d, p]) => { setDrivers(d); setPerformance(p) })
      .finally(() => setLoading(false))
  }, [])

  const handleOpenNotes = async (driver: Driver) => {
    setNotesDriver(driver)
    setNotesLoading(true)
    try {
      const data = await driverService.getNotes(driver.id)
      setNotes(data)
    } catch { showToast('Failed to load notes', 'error') }
    finally { setNotesLoading(false) }
  }

  const handleAddNote = async () => {
    if (!notesDriver || !newNote.trim()) return
    setAddingNote(true)
    try {
      const note = await driverService.addNote(notesDriver.id, newNote, noteCategory)
      setNotes(prev => [note, ...prev])
      setNewNote('')
      showToast('Note added')
    } catch { showToast('Failed to add note', 'error') }
    finally { setAddingNote(false) }
  }

  const handleDeleteNote = async (noteId: number) => {
    try {
      await driverService.deleteNote(noteId)
      setNotes(prev => prev.filter(n => n.id !== noteId))
    } catch { showToast('Failed to delete note', 'error') }
  }

  const getPerf = (id: number) => performance.find(p => p.driverId === id)

  const columns = [
    {
      key: 'name', label: 'Driver',
      render: (d: Driver) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-sky-100 flex items-center justify-center shrink-0">
            <span className="text-sky-600 font-bold text-sm">{d.name.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <p className="font-medium text-slate-900">{d.name}</p>
            <p className="text-xs text-slate-400">{d.email}</p>
          </div>
        </div>
      )
    },
    {
      key: 'assignedTrucks', label: 'Trucks',
      render: (d: Driver) => d.assignedTrucks.length > 0
        ? <div className="flex flex-wrap gap-1">
            {d.assignedTrucks.map(t => (
              <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium">{t}</span>
            ))}
          </div>
        : <span className="text-slate-400 text-xs">No trucks</span>
    },
    {
      key: 'performance', label: 'Performance',
      render: (d: Driver) => {
        const perf = getPerf(d.id)
        if (!perf) return <span className="text-slate-400 text-xs">No data</span>
        return (
          <div className="flex items-center gap-2">
            <Star size={13} className="text-amber-400 fill-amber-400" />
            <span className="text-sm font-semibold">{perf.score}</span>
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
          <button onClick={() => setPerfDriver(d)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-amber-50 transition-colors"
            title="Performance">
            <BarChart2 size={15} />
          </button>
          <button onClick={() => handleOpenNotes(d)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-violet-500 hover:bg-violet-50 transition-colors"
            title="Notes">
            <MessageSquare size={15} />
          </button>
        </div>
      )
    },
  ]

  const perfData = perfDriver ? getPerf(perfDriver.id) : null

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

      <PageHeader title="Drivers" subtitle={`${drivers.filter(d => d.isActive).length} active drivers`} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: drivers.length, color: 'bg-sky-50 text-sky-700' },
          { label: 'Active', value: drivers.filter(d => d.isActive).length, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Inactive', value: drivers.filter(d => !d.isActive).length, color: 'bg-red-50 text-red-700' },
          { label: 'Top Performers', value: performance.filter(p => p.badge === 'Top Performer' || p.badge === 'Good').length, color: 'bg-amber-50 text-amber-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <Card>
        <Table columns={columns} data={drivers} loading={loading} emptyMessage="No drivers found" />
      </Card>

      {/* Notes Modal */}
      <Modal open={!!notesDriver} onClose={() => { setNotesDriver(null); setNotes([]) }}
        title={`Notes - ${notesDriver?.name}`} size="lg">
        <div className="space-y-4">
          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <p className="text-sm font-medium text-slate-700">Add Note</p>
            <div className="flex gap-2">
              {(['Performance', 'Warning', 'Commendation'] as NoteCategory[]).map(cat => (
                <button key={cat} onClick={() => setNoteCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    noteCategory === cat ? 'bg-sky-500 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
            <textarea value={newNote} onChange={e => setNewNote(e.target.value)}
              placeholder="Write a note..." rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white
                         text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
            <Button onClick={handleAddNote} loading={addingNote} disabled={!newNote.trim()} size="sm">
              Add Note
            </Button>
          </div>

          {notesLoading ? (
            <div className="flex justify-center py-6">
              <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notes.length === 0 ? (
            <p className="text-center text-slate-400 text-sm py-4">No notes yet</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {notes.map(note => (
                <div key={note.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge label={note.category} variant={noteCategoryConfig[note.category as NoteCategory].variant} />
                      <span className="text-xs text-slate-400">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{note.note}</p>
                  </div>
                  <button onClick={() => handleDeleteNote(note.id)}
                    className="text-slate-300 hover:text-red-400 transition-colors shrink-0">
                    <XCircle size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Performance Modal */}
      <Modal open={!!perfDriver} onClose={() => setPerfDriver(null)}
        title={`Performance - ${perfDriver?.name}`} size="md">
        {perfData ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
              <div>
                <p className="text-sm text-slate-500">Overall Score</p>
                <p className="text-4xl font-bold text-slate-900 mt-1">{perfData.score}</p>
              </div>
              <div className="text-right">
                <Badge label={perfData.badge} variant={badgeVariant(perfData.badge)} />
                <p className="text-sm text-slate-500 mt-2">Rank #{perfData.rank}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Logs', value: perfData.totalLogs },
                { label: 'Avg Mileage', value: `${perfData.avgMileage} km/L` },
                { label: 'Total Cost', value: `$${perfData.totalCost.toLocaleString()}` },
                { label: 'Suspicious', value: perfData.suspiciousCount,
                  color: perfData.suspiciousCount > 0 ? 'text-red-600' : 'text-emerald-600' },
              ].map(s => (
                <div key={s.label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className={`text-lg font-bold mt-0.5 ${(s as any).color || 'text-slate-900'}`}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-slate-400 py-8">No performance data available</p>
        )}
      </Modal>
    </div>
  )
}
