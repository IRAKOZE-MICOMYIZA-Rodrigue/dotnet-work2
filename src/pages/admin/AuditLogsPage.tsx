import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search, Filter, Download, ClipboardList,
  Plus, Pencil, Trash2, UserCheck, Fuel,
  Key, ShieldAlert, LogIn, CheckCircle, XCircle
} from 'lucide-react'
import { Card, PageHeader } from '../../components/ui'
import api from '../../services/api'

interface AuditLog {
  id: number
  userId: number
  userName: string
  action: string
  entity: string
  entityKey: string
  details: string
  timestamp: string
}

const actionConfig: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  Create:        { icon: <Plus size={13} />,        color: 'text-emerald-600', bg: 'bg-emerald-100' },
  Update:        { icon: <Pencil size={13} />,      color: 'text-sky-600',     bg: 'bg-sky-100' },
  Delete:        { icon: <Trash2 size={13} />,      color: 'text-red-600',     bg: 'bg-red-100' },
  Deactivate:    { icon: <Trash2 size={13} />,      color: 'text-orange-600',  bg: 'bg-orange-100' },
  Assign:        { icon: <UserCheck size={13} />,   color: 'text-violet-600',  bg: 'bg-violet-100' },
  Activate:      { icon: <CheckCircle size={13} />, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  Complete:      { icon: <CheckCircle size={13} />, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  Cancel:        { icon: <XCircle size={13} />,     color: 'text-red-600',     bg: 'bg-red-100' },
  Review:        { icon: <ShieldAlert size={13} />, color: 'text-amber-600',   bg: 'bg-amber-100' },
  ResetPassword: { icon: <Key size={13} />,         color: 'text-violet-600',  bg: 'bg-violet-100' },
  SetBudget:     { icon: <Fuel size={13} />,        color: 'text-sky-600',     bg: 'bg-sky-100' },
  Login:         { icon: <LogIn size={13} />,       color: 'text-slate-600',   bg: 'bg-slate-100' },
}

const entityColors: Record<string, string> = {
  Truck:    'bg-sky-100 text-sky-700',
  User:     'bg-violet-100 text-violet-700',
  FuelLog:  'bg-emerald-100 text-emerald-700',
  Trip:     'bg-amber-100 text-amber-700',
  DriverNote: 'bg-pink-100 text-pink-700',
}

const ITEMS_PER_PAGE = 20

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState('')
  const [filterEntity, setFilterEntity] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    api.get('/auditlogs')
      .then(res => setLogs(res.data))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false))
  }, [])

  // Filter + Search
  const filtered = logs.filter(l => {
    const matchSearch = !search ||
      l.userName.toLowerCase().includes(search.toLowerCase()) ||
      l.details.toLowerCase().includes(search.toLowerCase()) ||
      l.entity.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase())
    const matchAction = !filterAction || l.action === filterAction
    const matchEntity = !filterEntity || l.entity === filterEntity
    return matchSearch && matchAction && matchEntity
  })

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const uniqueActions = [...new Set(logs.map(l => l.action))]
  const uniqueEntities = [...new Set(logs.map(l => l.entity))]

  // Stats
  const today = new Date().toDateString()
  const todayLogs = logs.filter(l => new Date(l.timestamp).toDateString() === today).length

  const handleExport = () => {
    const csv = [
      'ID,User,Action,Entity,EntityKey,Details,Timestamp',
      ...filtered.map(l =>
        `${l.id},"${l.userName}","${l.action}","${l.entity}","${l.entityKey}","${l.details}","${new Date(l.timestamp).toLocaleString()}"`
      )
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const getActionConfig = (action: string) =>
    actionConfig[action] || { icon: <ClipboardList size={13} />, color: 'text-slate-600', bg: 'bg-slate-100' }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Audit Logs"
        subtitle={`${logs.length} total records`}
        action={
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm
                       font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <Download size={15} />
            Export CSV
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Logs', value: logs.length, color: 'bg-sky-50 text-sky-700' },
          { label: 'Today', value: todayLogs, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Actions', value: uniqueActions.length, color: 'bg-violet-50 text-violet-700' },
          { label: 'Entities', value: uniqueEntities.length, color: 'bg-amber-50 text-amber-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by user, action, entity, details..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm
                         bg-slate-50 text-slate-900 placeholder-slate-400 outline-none
                         focus:ring-2 focus:ring-sky-400 focus:border-transparent"
            />
          </div>

          {/* Action Filter */}
          <div className="flex items-center gap-2">
            <Filter size={15} className="text-slate-400 shrink-0" />
            <select
              value={filterAction}
              onChange={e => { setFilterAction(e.target.value); setPage(1) }}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50
                         outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
            >
              <option value="">All Actions</option>
              {uniqueActions.map(a => <option key={a} value={a}>{a}</option>)}
            </select>

            <select
              value={filterEntity}
              onChange={e => { setFilterEntity(e.target.value); setPage(1) }}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50
                         outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
            >
              <option value="">All Entities</option>
              {uniqueEntities.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
        </div>

        {/* Results count */}
        {(search || filterAction || filterEntity) && (
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Showing {filtered.length} of {logs.length} logs
            </p>
            <button
              onClick={() => { setSearch(''); setFilterAction(''); setFilterEntity(''); setPage(1) }}
              className="text-xs text-sky-500 hover:text-sky-600 font-medium"
            >
              Clear filters
            </button>
          </div>
        )}
      </Card>

      {/* Logs List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : paginated.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <ClipboardList size={40} className="mb-3 text-slate-300" />
          <p className="text-sm">No audit logs found</p>
        </div>
      ) : (
        <Card>
          <div className="space-y-1">
            {paginated.map((log, i) => {
              const cfg = getActionConfig(log.action)
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="flex items-start gap-4 p-3.5 rounded-xl hover:bg-slate-50
                             transition-colors group"
                >
                  {/* Action Icon */}
                  <div className={`w-8 h-8 rounded-lg ${cfg.bg} ${cfg.color}
                                   flex items-center justify-center shrink-0 mt-0.5`}>
                    {cfg.icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900">{log.userName}</span>
                      <span className={`text-xs font-medium ${cfg.color}`}>{log.action}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                                       ${entityColors[log.entity] || 'bg-slate-100 text-slate-600'}`}>
                        {log.entity} #{log.entityKey}
                      </span>
                    </div>
                    {log.details && (
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{log.details}</p>
                    )}
                  </div>

                  {/* Timestamp */}
                  <div className="text-right shrink-0">
                    <p className="text-xs text-slate-500">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Page {page} of {totalPages} · {filtered.length} results
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200
                             text-slate-600 hover:bg-slate-50 disabled:opacity-40
                             disabled:cursor-not-allowed transition-colors"
                >
                  Prev
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const p = page <= 3 ? i + 1 : page - 2 + i
                  if (p < 1 || p > totalPages) return null
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        p === page
                          ? 'bg-sky-500 text-white'
                          : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  )
                })}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200
                             text-slate-600 hover:bg-slate-50 disabled:opacity-40
                             disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
