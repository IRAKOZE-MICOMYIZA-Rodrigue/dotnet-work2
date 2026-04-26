import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts'
import {
  Truck, Users, Fuel, AlertTriangle,
  TrendingUp, ShieldAlert, Activity
} from 'lucide-react'
import { StatCard, Card, Badge, Table } from '../../components/ui'
import api from '../../services/api'

// Mock data - izahindurwa na real API data
const monthlyData = [
  { month: 'Jan', fuel: 3200, cost: 4640 },
  { month: 'Feb', fuel: 2800, cost: 4060 },
  { month: 'Mar', fuel: 3600, cost: 5220 },
  { month: 'Apr', fuel: 4100, cost: 5945 },
  { month: 'May', fuel: 3800, cost: 5510 },
  { month: 'Jun', fuel: 4200, cost: 6090 },
]

const truckCostData = [
  { truck: 'TRK-001', cost: 1850 },
  { truck: 'TRK-002', cost: 1420 },
  { truck: 'TRK-003', cost: 2100 },
  { truck: 'TRK-004', cost: 980 },
  { truck: 'TRK-005', cost: 1650 },
]

interface DashboardData {
  totalLogs: number
  totalFuel: number
  totalCost: number
  avgMileage: number
  suspiciousCount: number
  unreviewedSuspiciousCount: number
  recentLogs: any[]
  topDrivers: any[]
  inactiveDrivers: any[]
  unusedTrucks: any[]
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/admin')
      .then(res => setData(res.data))
      .catch(() => {
        // Fallback mock data niba API itarakorwa
        setData({
          totalLogs: 245,
          totalFuel: 32450,
          totalCost: 47052,
          avgMileage: 6.8,
          suspiciousCount: 8,
          unreviewedSuspiciousCount: 3,
          recentLogs: [],
          topDrivers: [],
          inactiveDrivers: [],
          unusedTrucks: [],
        })
      })
      .finally(() => setLoading(false))
  }, [])

  const recentLogsColumns = [
    { key: 'date', label: 'Date', render: (r: any) => new Date(r.date).toLocaleDateString() },
    { key: 'truckCode', label: 'Truck' },
    { key: 'driverName', label: 'Driver' },
    { key: 'fuel', label: 'Fuel (L)', render: (r: any) => `${r.fuel}L` },
    { key: 'cost', label: 'Cost', render: (r: any) => `$${r.cost}` },
    {
      key: 'isSuspicious', label: 'Status',
      render: (r: any) => r.isSuspicious
        ? <Badge label="Suspicious" variant="danger" />
        : <Badge label="Normal" variant="success" />
    },
  ]

  const topDriverColumns = [
    { key: 'rank', label: '#', render: (r: any) => (
      <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-700 text-xs font-bold
                       flex items-center justify-center">{r.rank ?? '-'}</span>
    )},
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

      {/* Unreviewed Alert Banner */}
      {data && data.unreviewedSuspiciousCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 bg-red-50 border border-red-200
                     rounded-2xl text-red-700"
        >
          <ShieldAlert size={20} className="shrink-0" />
          <p className="text-sm font-medium">
            {data.unreviewedSuspiciousCount} suspicious fuel log(s) need your review.
          </p>
          <a href="/admin/fuel-logs"
            className="ml-auto text-sm font-semibold underline hover:no-underline">
            Review now
          </a>
        </motion.div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Fuel Logs"
          value={loading ? '...' : data?.totalLogs ?? 0}
          subtitle="All time records"
          icon={Activity}
          color="sky"
          trend={{ value: 12, label: 'vs last month' }}
        />
        <StatCard
          title="Total Fuel Used"
          value={loading ? '...' : `${(data?.totalFuel ?? 0).toLocaleString()}L`}
          subtitle="Litres consumed"
          icon={Fuel}
          color="emerald"
          trend={{ value: 8, label: 'vs last month' }}
        />
        <StatCard
          title="Total Cost"
          value={loading ? '...' : `$${(data?.totalCost ?? 0).toLocaleString()}`}
          subtitle="Fleet fuel spend"
          icon={TrendingUp}
          color="violet"
          trend={{ value: -3, label: 'vs last month' }}
        />
        <StatCard
          title="Suspicious Logs"
          value={loading ? '...' : data?.suspiciousCount ?? 0}
          subtitle={`${data?.unreviewedSuspiciousCount ?? 0} unreviewed`}
          icon={AlertTriangle}
          color="red"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

        {/* Monthly Fuel + Cost Chart */}
        <Card title="Monthly Fuel & Cost" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              />
              <Area type="monotone" dataKey="fuel" stroke="#0ea5e9" strokeWidth={2}
                fill="url(#fuelGrad)" name="Fuel (L)" />
              <Area type="monotone" dataKey="cost" stroke="#8b5cf6" strokeWidth={2}
                fill="url(#costGrad)" name="Cost ($)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Cost by Truck */}
        <Card title="Cost by Truck">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={truckCostData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="truck" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="cost" fill="#0ea5e9" radius={[6, 6, 0, 0]} name="Cost ($)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

        {/* Recent Fuel Logs */}
        <Card title="Recent Fuel Logs"
          action={
            <a href="/admin/fuel-logs"
              className="text-xs text-sky-500 hover:text-sky-600 font-medium">
              View all
            </a>
          }
        >
          <Table
            columns={recentLogsColumns}
            data={data?.recentLogs ?? []}
            loading={loading}
            emptyMessage="No fuel logs yet"
          />
        </Card>

        {/* Top Drivers */}
        <Card title="Top Drivers"
          action={
            <a href="/admin/drivers"
              className="text-xs text-sky-500 hover:text-sky-600 font-medium">
              View all
            </a>
          }
        >
          <Table
            columns={topDriverColumns}
            data={data?.topDrivers ?? []}
            loading={loading}
            emptyMessage="No driver data yet"
          />
        </Card>
      </div>

      {/* Alerts Row */}
      {data && (data.inactiveDrivers?.length > 0 || data.unusedTrucks?.length > 0) && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

          {/* Inactive Drivers */}
          {data.inactiveDrivers?.length > 0 && (
            <Card title="Inactive Drivers" className="border-amber-100">
              <div className="space-y-3">
                {data.inactiveDrivers.slice(0, 4).map((d: any, i: number) => (
                  <div key={i} className="flex items-center justify-between py-2
                                          border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                        <Users size={14} className="text-amber-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{d.driverName}</p>
                        <p className="text-xs text-slate-400">
                          Last active {d.daysSinceLastActivity} days ago
                        </p>
                      </div>
                    </div>
                    <Badge label="Inactive" variant="warning" />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Unused Trucks */}
          {data.unusedTrucks?.length > 0 && (
            <Card title="Unused Trucks" className="border-slate-100">
              <div className="space-y-3">
                {data.unusedTrucks.slice(0, 4).map((t: any, i: number) => (
                  <div key={i} className="flex items-center justify-between py-2
                                          border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <Truck size={14} className="text-slate-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{t.truckCode}</p>
                        <p className="text-xs text-slate-400">
                          Unused for {t.daysSinceLastUse} days
                        </p>
                      </div>
                    </div>
                    <Badge label="Idle" variant="default" />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
