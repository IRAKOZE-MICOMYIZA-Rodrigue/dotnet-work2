import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts'
import { Fuel, TrendingUp, AlertTriangle, Activity, ShieldAlert } from 'lucide-react'
import { StatCard, Card, Badge, Table } from '../../components/ui'
import api from '../../services/api'

export default function ManagerDashboard() {
  const [data, setData] = useState<any>(null)
  const [trends, setTrends] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/manager'),
      api.get('/dashboard/trends?months=6'),
    ])
      .then(([d, t]) => { setData(d.data); setTrends(t.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const recentColumns = [
    { key: 'date', label: 'Date', render: (r: any) => new Date(r.date).toLocaleDateString() },
    { key: 'truckCode', label: 'Truck' },
    { key: 'driverName', label: 'Driver' },
    { key: 'fuel', label: 'Fuel', render: (r: any) => `${r.fuel}L` },
    { key: 'cost', label: 'Cost', render: (r: any) => `$${r.cost}` },
    {
      key: 'isSuspicious', label: 'Status',
      render: (r: any) => r.isSuspicious
        ? <Badge label="Suspicious" variant="danger" />
        : <Badge label="Normal" variant="success" />
    },
  ]

  const topDriverColumns = [
    {
      key: 'rank', label: '#',
      render: (r: any) => (
        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                         ${r.rank === 1 ? 'bg-amber-100 text-amber-700' :
                           r.rank === 2 ? 'bg-slate-200 text-slate-700' :
                           r.rank === 3 ? 'bg-orange-100 text-orange-700' :
                           'bg-slate-100 text-slate-500'}`}>
          {r.rank}
        </span>
      )
    },
    { key: 'driverName', label: 'Driver' },
    { key: 'avgMileage', label: 'Avg Mileage', render: (r: any) => `${r.avgMileage} km/L` },
    { key: 'totalLogs', label: 'Logs' },
    {
      key: 'badge', label: 'Badge',
      render: (r: any) => {
        const v = r.badge === 'Top Performer' ? 'success'
          : r.badge === 'Good' ? 'info'
          : r.badge === 'Average' ? 'warning' : 'danger'
        return <Badge label={r.badge || 'N/A'} variant={v} />
      }
    },
  ]

  return (
    <div className="space-y-6">
      {/* Suspicious Alert */}
      {data?.unreviewedSuspiciousCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700"
        >
          <ShieldAlert size={18} className="shrink-0" />
          <p className="text-sm font-medium">
            {data.unreviewedSuspiciousCount} suspicious fuel log(s) need your review.
          </p>
          <a href="/manager/fuel-logs"
            className="ml-auto text-sm font-semibold underline hover:no-underline">
            Review now
          </a>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Fuel Logs" value={loading ? '...' : data?.totalLogs ?? 0}
          subtitle="All records" icon={Activity} color="sky"
          trend={{ value: 8, label: 'vs last month' }} />
        <StatCard title="Total Fuel Used" value={loading ? '...' : `${(data?.totalFuel ?? 0).toLocaleString()}L`}
          subtitle="Litres consumed" icon={Fuel} color="emerald" />
        <StatCard title="Total Cost" value={loading ? '...' : `$${(data?.totalCost ?? 0).toLocaleString()}`}
          subtitle="Fleet fuel spend" icon={TrendingUp} color="violet" />
        <StatCard title="Suspicious Logs" value={loading ? '...' : data?.suspiciousCount ?? 0}
          subtitle={`${data?.unreviewedSuspiciousCount ?? 0} unreviewed`}
          icon={AlertTriangle} color="red" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card title="Monthly Fuel & Cost" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trends} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="mgFuel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="mgCost" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="totalFuel" stroke="#0ea5e9" strokeWidth={2}
                fill="url(#mgFuel)" name="Fuel (L)" />
              <Area type="monotone" dataKey="totalCost" stroke="#8b5cf6" strokeWidth={2}
                fill="url(#mgCost)" name="Cost ($)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Cost by Truck">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.costByTruck ?? []} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="truckCode" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
              <Bar dataKey="cost" fill="#0ea5e9" radius={[6, 6, 0, 0]} name="Cost ($)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card title="Recent Fuel Logs"
          action={<a href="/manager/fuel-logs" className="text-xs text-sky-500 hover:text-sky-600 font-medium">View all</a>}>
          <Table columns={recentColumns} data={data?.recentLogs ?? []} loading={loading} emptyMessage="No fuel logs yet" />
        </Card>
        <Card title="Top Drivers"
          action={<a href="/manager/drivers" className="text-xs text-sky-500 hover:text-sky-600 font-medium">View all</a>}>
          <Table columns={topDriverColumns} data={data?.topDrivers ?? []} loading={loading} emptyMessage="No driver data yet" />
        </Card>
      </div>
    </div>
  )
}
