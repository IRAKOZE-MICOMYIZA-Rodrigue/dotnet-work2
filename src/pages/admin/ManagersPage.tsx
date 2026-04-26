import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, KeyRound, CheckCircle, XCircle, UserCheck } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import ManagerForm from '../../components/admin/ManagerForm'
import ResetPasswordForm from '../../components/admin/ResetPasswordForm'
import { managerService } from '../../services/managerService'
import type { Manager, CreateManagerDto } from '../../types'

export default function ManagersPage() {
  const [managers, setManagers] = useState<Manager[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deactivating, setDeactivating] = useState(false)

  // Modals
  const [createOpen, setCreateOpen] = useState(false)
  const [deactivateManager, setDeactivateManager] = useState<Manager | null>(null)
  const [resetManager, setResetManager] = useState<Manager | null>(null)

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadManagers = async () => {
    setLoading(true)
    try {
      const data = await managerService.getAll()
      setManagers(data)
    } catch {
      showToast('Failed to load managers', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadManagers() }, [])

  const handleCreate = async (data: CreateManagerDto) => {
    setSaving(true)
    try {
      await managerService.create(data)
      showToast('Manager created successfully')
      setCreateOpen(false)
      loadManagers()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to create manager', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async () => {
    if (!deactivateManager) return
    setDeactivating(true)
    try {
      await managerService.deactivate(deactivateManager.id)
      showToast('Manager deactivated successfully')
      setDeactivateManager(null)
      loadManagers()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to deactivate manager', 'error')
    } finally {
      setDeactivating(false)
    }
  }

  const handleResetPassword = async (password: string) => {
    if (!resetManager) return
    setSaving(true)
    try {
      await managerService.resetPassword(resetManager.id, password)
      showToast('Password reset successfully')
      setResetManager(null)
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to reset password', 'error')
    } finally {
      setSaving(false)
    }
  }

  const activeManagers = managers.filter(m => m.isActive).length

  const columns = [
    {
      key: 'name', label: 'Manager',
      render: (m: Manager) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
            <span className="text-violet-600 font-bold text-sm">
              {m.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-slate-900">{m.name}</p>
            <p className="text-xs text-slate-400">{m.email}</p>
          </div>
        </div>
      )
    },
    {
      key: 'role', label: 'Role',
      render: () => (
        <div className="flex items-center gap-1.5">
          <UserCheck size={14} className="text-violet-500" />
          <span className="text-sm text-slate-600 capitalize">Fleet Manager</span>
        </div>
      )
    },
    {
      key: 'isActive', label: 'Status',
      render: (m: Manager) => m.isActive
        ? <Badge label="Active" variant="success" />
        : <Badge label="Inactive" variant="danger" />
    },
    {
      key: 'actions', label: 'Actions',
      render: (m: Manager) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setResetManager(m)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500
                       hover:bg-sky-50 transition-colors"
            title="Reset Password"
          >
            <KeyRound size={15} />
          </button>
          {m.isActive && (
            <button
              onClick={() => setDeactivateManager(m)}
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
        title="Managers"
        subtitle={`${activeManagers} active managers`}
        action={
          <Button icon={Plus} onClick={() => setCreateOpen(true)}>
            Add Manager
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Managers', value: managers.length, color: 'bg-violet-50 text-violet-700' },
          { label: 'Active', value: activeManagers, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Inactive', value: managers.length - activeManagers, color: 'bg-red-50 text-red-700' },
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
          data={managers}
          loading={loading}
          emptyMessage="No managers found. Add your first manager."
        />
      </Card>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add New Manager">
        <ManagerForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          loading={saving}
        />
      </Modal>

      {/* Deactivate Confirm */}
      <ConfirmDialog
        open={!!deactivateManager}
        onClose={() => setDeactivateManager(null)}
        onConfirm={handleDeactivate}
        loading={deactivating}
        title="Deactivate Manager"
        message={`Are you sure you want to deactivate "${deactivateManager?.name}"? They will no longer be able to login.`}
      />

      {/* Reset Password Modal */}
      <Modal open={!!resetManager} onClose={() => setResetManager(null)} title="Reset Password" size="sm">
        {resetManager && (
          <ResetPasswordForm
            driverName={resetManager.name}
            onSubmit={handleResetPassword}
            onCancel={() => setResetManager(null)}
            loading={saving}
          />
        )}
      </Modal>
    </div>
  )
}
