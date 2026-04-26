import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { Plus, CheckCircle, XCircle, AlertTriangle, PiggyBank } from 'lucide-react'
import { Badge, Button, Card, PageHeader } from '../../components/ui'
import Modal from '../../components/ui/Modal'
import { budgetService } from '../../services/budgetService'
import { truckService } from '../../services/truckService'
import type { Truck } from '../../types'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  truckId: z.coerce.number().min(1, 'Select a truck'),
  month: z.coerce.number().min(1).max(12),
  year: z.coerce.number().min(2020).max(2100),
  budgetAmount: z.coerce.number().min(1, 'Budget must be greater than 0'),
})

type FormData = z.infer<typeof schema>

const alertConfig = {
  OK:       { color: 'bg-emerald-50 border-emerald-200', bar: 'bg-emerald-500', text: 'text-emerald-700', variant: 'success' as const },
  Warning:  { color: 'bg-amber-50 border-amber-200',   bar: 'bg-amber-500',   text: 'text-amber-700',   variant: 'warning' as const },
  Exceeded: { color: 'bg-red-50 border-red-200',       bar: 'bg-red-500',     text: 'text-red-700',     variant: 'danger' as const },
}

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export default function BudgetPage() {
  const now = new Date()
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(now.getFullYear())
  const [budgets, setBudgets] = useState<any[]>([])
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: { month: selectedMonth, year: selectedYear, budgetAmount: 500 }
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const [budgetData, trucksData] = await Promise.all([
        budgetService.getStatusByMonth(selectedMonth, selectedYear),
        truckService.getAll(),
      ])
      setBudgets(budgetData)
      setTrucks(trucksData)
    } catch {
      setBudgets([])
      setTrucks(await truckService.getAll().catch(() => []))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [selectedMonth, selectedYear])

  const handleSetBudget = async (data: FormData) => {
    setSaving(true)
    try {
      await budgetService.setBudget(data as any)
      showToast('Budget set successfully')
      setModalOpen(false)
      reset()
      loadData()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to set budget', 'error')
    } finally {
      setSaving(false)
    }
  }

  const openModalForTruck = (truck: Truck) => {
    setValue('truckId', truck.id)
    setValue('month', selectedMonth)
    setValue('year', selectedYear)
    setModalOpen(true)
  }

  // Stats
  const totalBudget = budgets.reduce((s, b) => s + b.budgetAmount, 0)
  const totalSpent = budgets.reduce((s, b) => s + b.spentAmount, 0)
  const exceeded = budgets.filter(b => b.alertLevel === 'Exceeded').length
  const warnings = budgets.filter(b => b.alertLevel === 'Warning').length

  // Chart data
  const chartData = budgets.map(b => ({
    name: b.truckCode,
    Budget: b.budgetAmount,
    Spent: b.spentAmount,
    alert: b.alertLevel,
  }))

  // Trucks without budget
  const trucksWithBudget = new Set(budgets.map(b => b.truckId))
  const trucksWithoutBudget = trucks.filter(t => !t.isDeleted && !trucksWithBudget.has(t.id))

  const inputClass = (hasError: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm bg-slate-50 text-slate-900
     placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-400
     focus:border-transparent transition-all
     ${hasError ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-sky-300'}`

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
        title="Budget Management"
        subtitle={`${months[selectedMonth - 1]} ${selectedYear}`}
        action={
          <Button icon={Plus} onClick={() => { reset({ month: selectedMonth, year: selectedYear, budgetAmount: 500 }); setModalOpen(true) }}>
            Set Budget
          </Button>
        }
      />

      {/* Month/Year Selector */}
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={selectedMonth}
          onChange={e => setSelectedMonth(Number(e.target.value))}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white
                     outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
        >
          {months.map((m, i) => (
            <option key={m} value={i + 1}>{m}</option>
          ))}
        </select>
        <select
          value={selectedYear}
          onChange={e => setSelectedYear(Number(e.target.value))}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white
                     outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
        >
          {[2024, 2025, 2026].map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Budget', value: `$${totalBudget.toLocaleString()}`, color: 'bg-sky-50 text-sky-700' },
          { label: 'Total Spent', value: `$${totalSpent.toLocaleString()}`, color: 'bg-violet-50 text-violet-700' },
          { label: 'Exceeded', value: exceeded, color: 'bg-red-50 text-red-700' },
          { label: 'Warnings', value: warnings, color: 'bg-amber-50 text-amber-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Alerts */}
          {(exceeded > 0 || warnings > 0) && (
            <div className="space-y-2">
              {budgets.filter(b => b.alertLevel !== 'OK').map((b, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center gap-3 p-4 rounded-2xl border
                              ${alertConfig[b.alertLevel as keyof typeof alertConfig].color}`}
                >
                  <AlertTriangle size={16} className={`shrink-0 ${alertConfig[b.alertLevel as keyof typeof alertConfig].text}`} />
                  <p className={`text-sm font-medium ${alertConfig[b.alertLevel as keyof typeof alertConfig].text}`}>
                    <strong>{b.truckCode}</strong>: Spent ${b.spentAmount} of ${b.budgetAmount} budget
                    ({b.usagePercent}%)
                    {b.alertLevel === 'Exceeded' && ` — Over by $${(b.spentAmount - b.budgetAmount).toFixed(2)}`}
                  </p>
                  <Badge label={b.alertLevel} variant={alertConfig[b.alertLevel as keyof typeof alertConfig].variant} />
                </motion.div>
              ))}
            </div>
          )}

          {/* Chart */}
          {chartData.length > 0 && (
            <Card title="Budget vs Spent by Truck">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="Budget" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Budget ($)" />
                  <Bar dataKey="Spent" radius={[4, 4, 0, 0]} name="Spent ($)">
                    {chartData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.alert === 'Exceeded' ? '#ef4444' : entry.alert === 'Warning' ? '#f59e0b' : '#0ea5e9'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Budget Cards */}
          {budgets.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {budgets.map((b, i) => {
                const cfg = alertConfig[b.alertLevel as keyof typeof alertConfig]
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`p-5 rounded-2xl border ${cfg.color}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-bold text-slate-900">{b.truckCode}</p>
                        <p className="text-xs text-slate-500">{b.model}</p>
                      </div>
                      <Badge label={b.alertLevel} variant={cfg.variant} />
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                        <span>Spent: <strong className="text-slate-900">${b.spentAmount}</strong></span>
                        <span>Budget: <strong className="text-slate-900">${b.budgetAmount}</strong></span>
                      </div>
                      <div className="w-full bg-white/60 rounded-full h-2.5">
                        <div
                          className={`h-2.5 rounded-full transition-all ${cfg.bar}`}
                          style={{ width: `${Math.min(b.usagePercent, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1.5 text-xs">
                        <span className={`font-semibold ${cfg.text}`}>{b.usagePercent}% used</span>
                        <span className="text-slate-500">
                          {b.alertLevel === 'Exceeded'
                            ? `Over by $${(b.spentAmount - b.budgetAmount).toFixed(2)}`
                            : `$${b.remainingAmount} remaining`
                          }
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => openModalForTruck({ id: b.truckId, code: b.truckCode } as Truck)}
                      className="w-full text-xs font-medium text-slate-500 hover:text-sky-600
                                 py-1.5 rounded-lg hover:bg-white/50 transition-colors"
                    >
                      Update Budget
                    </button>
                  </motion.div>
                )
              })}
            </div>
          )}

          {/* Trucks without budget */}
          {trucksWithoutBudget.length > 0 && (
            <Card title={`Trucks Without Budget (${trucksWithoutBudget.length})`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {trucksWithoutBudget.map(t => (
                  <div key={t.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center">
                        <PiggyBank size={14} className="text-slate-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{t.code}</p>
                        <p className="text-xs text-slate-400">{t.model}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => openModalForTruck(t)}>
                      Set
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {budgets.length === 0 && trucksWithoutBudget.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <PiggyBank size={40} className="mb-3 text-slate-300" />
              <p className="text-sm">No trucks found. Add trucks first.</p>
            </div>
          )}
        </>
      )}

      {/* Set Budget Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Set Truck Budget" size="sm">
        <form onSubmit={handleSubmit(handleSetBudget)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Truck</label>
            <select {...register('truckId')} className={inputClass(!!errors.truckId)}>
              <option value="">Select truck...</option>
              {trucks.filter(t => !t.isDeleted).map(t => (
                <option key={t.id} value={t.id}>{t.code} - {t.model}</option>
              ))}
            </select>
            {errors.truckId && <p className="text-red-500 text-xs mt-1">{errors.truckId.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Month</label>
              <select {...register('month')} className={inputClass(!!errors.month)}>
                {months.map((m, i) => (
                  <option key={m} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Year</label>
              <select {...register('year')} className={inputClass(!!errors.year)}>
                {[2024, 2025, 2026].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Budget Amount ($)
            </label>
            <input
              {...register('budgetAmount')}
              type="number"
              placeholder="e.g. 500"
              className={inputClass(!!errors.budgetAmount)}
            />
            {errors.budgetAmount && (
              <p className="text-red-500 text-xs mt-1">{errors.budgetAmount.message}</p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={saving} className="flex-1">Save Budget</Button>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} disabled={saving} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
