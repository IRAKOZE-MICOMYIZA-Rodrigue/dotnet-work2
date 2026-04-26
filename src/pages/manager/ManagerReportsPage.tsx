import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { FileText, Download, Search, CheckCircle, XCircle } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import { reportService } from '../../services/reportService'
import { truckService } from '../../services/truckService'
import { driverService } from '../../services/driverService'
import type { Truck, Driver } from '../../types'
import { useEffect } from 'react'

export default function ManagerReportsPage() {
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const now = new Date()
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  const today = now.toISOString().split('T')[0]

  const [filters, setFilters] = useState({
    fromDate: firstDay,
    toDate: today,
    truckId: '',
    driverId: '',
  })

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    Promise.all([truckService.getAll().catch(() => []), driverService.getAll().catch(() => [])])
      .then(([t, d]) => { setTrucks(t); setDrivers(d) })
      .catch(() => {})
  }, [])

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const data = await reportService.generate({
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        truckId: filters.truckId ? Number(filters.truckId) : undefined,
        driverId: filters.driverId ? Number(filters.driverId) : undefined,
      })
      setReport(data)
    } catch { showToast('Failed to generate report', 'error') }
    finally { setLoading(false) }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const blob = await reportService.exportCsv({
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        truckId: filters.truckId ? Number(filters.truckId) : undefined,
        driverId: filters.driverId ? Number(filters.driverId) : undefined,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `report-${filters.fromDate}-to-${filters.toDate}.csv`
      a.click()
      URL.revokeObjectURL(url)
      showToast('CSV exported successfully')
    } catch { showToast('Failed to export', 'error') }
    finally { setExporting(false) }
  }

  const inputClass = 'px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-sky-400 w-full'

  const logColumns = [
    { key: 'date', label: 'Date', render: (r: any) => new Date(r.date).toLocaleDateString() },
    { key: 'truckCode', label: 'Truck' },
    { key: 'driverName', label: 'Driver' },
    { key: 'fuel', label: 'Fuel', render: (r: any) => `${r.fuel}L` },
    { key: 'mileage', label: 'Mileage', render: (r: any) => `${r.mileage} km/L` },
    { key: 'cost', label: 'Cost', render: (r: any) => `$${r.cost}` },
    {
      key: 'isSuspicious', label: 'Status',
      render: (r: any) => r.isSuspicious
        ? <Badge label="Suspicious" variant="danger" />
        : <Badge label="Normal" variant="success" />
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

      <PageHeader title="Reports" subtitle="Generate fuel consumption reports" />

      {/* Filters */}
      <Card title="Report Parameters">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">From Date</label>
            <input type="date" value={filters.fromDate}
              onChange={e => setFilters(f => ({ ...f, fromDate: e.target.value }))}
              className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">To Date</label>
            <input type="date" value={filters.toDate}
              onChange={e => setFilters(f => ({ ...f, toDate: e.target.value }))}
              className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Truck (optional)</label>
            <select value={filters.truckId}
              onChange={e => setFilters(f => ({ ...f, truckId: e.target.value }))}
              className={inputClass}>
              <option value="">All Trucks</option>
              {trucks.filter(t => !t.isDeleted).map(t => (
                <option key={t.id} value={t.id}>{t.code}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Driver (optional)</label>
            <select value={filters.driverId}
              onChange={e => setFilters(f => ({ ...f, driverId: e.target.value }))}
              className={inputClass}>
              <option value="">All Drivers</option>
              {drivers.filter(d => d.isActive).map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <Button icon={Search} loading={loading} onClick={handleGenerate}>
            Generate Report
          </Button>
          {report && (
            <Button icon={Download} variant="secondary" loading={exporting} onClick={handleExport}>
              Export CSV
            </Button>
          )}
        </div>
      </Card>

      {/* Report Results */}
      {report && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Fuel', value: `${report.summary.totalFuel}L`, color: 'bg-sky-50 text-sky-700' },
              { label: 'Total Cost', value: `$${report.summary.totalCost}`, color: 'bg-violet-50 text-violet-700' },
              { label: 'Avg Mileage', value: `${report.summary.avgMileage} km/L`, color: 'bg-emerald-50 text-emerald-700' },
              { label: 'Cost/km', value: `$${report.summary.costPerKm}`, color: 'bg-amber-50 text-amber-700' },
            ].map(s => (
              <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
              </div>
            ))}
          </div>

          {/* By Truck Chart */}
          {report.byTruck?.length > 0 && (
            <Card title="Breakdown by Truck">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={report.byTruck} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
                  <Bar dataKey="cost" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Cost ($)" />
                  <Bar dataKey="fuel" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Fuel (L)" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* By Driver */}
          {report.byDriver?.length > 0 && (
            <Card title="Breakdown by Driver">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Driver', 'Logs', 'Fuel (L)', 'Cost ($)', 'Avg Mileage', 'Suspicious'].map(h => (
                        <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider pb-3 pr-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {report.byDriver.map((d: any, i: number) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="py-3 pr-4 text-sm font-medium text-slate-900">{d.driverName}</td>
                        <td className="py-3 pr-4 text-sm text-slate-600">{d.count}</td>
                        <td className="py-3 pr-4 text-sm text-slate-600">{d.fuel}</td>
                        <td className="py-3 pr-4 text-sm text-slate-600">${d.cost}</td>
                        <td className="py-3 pr-4 text-sm text-slate-600">{d.avgMileage} km/L</td>
                        <td className="py-3 pr-4">
                          {d.suspiciousCount > 0
                            ? <Badge label={`${d.suspiciousCount} suspicious`} variant="danger" />
                            : <Badge label="Clean" variant="success" />
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Logs Table */}
          <Card title={`Fuel Logs (${report.logs?.length ?? 0})`}
            action={<span className="text-xs text-slate-400">{report.summary.truckLabel}</span>}>
            <Table columns={logColumns} data={report.logs ?? []} emptyMessage="No logs in this period" />
          </Card>
        </motion.div>
      )}

      {!report && !loading && (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <FileText size={40} className="mb-3 text-slate-300" />
          <p className="text-sm">Set parameters and click Generate Report</p>
        </div>
      )}
    </div>
  )
}
