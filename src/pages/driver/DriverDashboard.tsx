import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Fuel, TrendingUp, AlertTriangle, Activity, Star, Truck } from 'lucide-react'
import { StatCard, Card, Badge, Table } from '../../components/ui'
import api from '../../services/api'
import { useAuthStore } from '../../store/authStore'

export default function DriverDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()

  useEffect(() => {
    api.get('/dashboard/driver')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const recentColumns = [
    { key: 'date', label: 'Date', render: (r: any) => new Date(r.date).toLocaleDateString() },
    { key: 'truckCode', label: 'Truck' },
    { key: 'fuel', label: 'Fuel', render: (r: any) => `${r.fuel}L` },
    { key: 'mileage', label: 'Mileage', render: (r: any) => `${r.mileage} km/L` },
    { key: 'cost', label: 'Cost', render: (r: any) => `$${r.cost}` },
    {
      key: 'isSuspicious', label: 'Status',
      render: (r: any) => r.isSuspicious
        ? <Badge label="Flagged" variant="danger" />
        : <Badge label="Normal" variant="success" />
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-5 rounded-2xl text-white"
        style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)' }}
      >
        <p className="text-sky-100 text-sm">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},</p>
        <h2 className="text-2xl font-bold mt-0.5">{user?.name} 👋</h2>
        <p className="text-sky-100 text-sm mt-1">
          You have {data?.assignedTrucks?.length ?? 0} truck(s) assigned to you
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Logs" value={loading ? '...' : data?.totalLogs ?? 0}
          subtitle="Your fuel records" icon={Activity} color="sky" />
        <StatCard title="Total Fuel" value={loading ? '...' : `${(data?.totalFuel ?? 0).toLocaleString()}L`}
          subtitle="Litres consumed" icon={Fuel} color="emerald" />
        <StatCard title="Total Cost" value={loading ? '...' : `$${(data?.totalCost ?? 0).toLocaleString()}`}
          subtitle="Fuel spend" icon={TrendingUp} color="violet" />
        <StatCard title="Avg Mileage" value={loading ? '...' : `${data?.avgMileage ?? 0} km/L`}
          subtitle="Fuel efficiency" icon={Star} color="amber" />
      </div>

      {/* Suspicious Alert */}
      {data?.suspiciousCount > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-700"
        >
          <AlertTriangle size={18} className="shrink-0" />
          <p className="text-sm font-medium">
            {data.suspiciousCount} of your fuel log(s) have been flagged for review.
          </p>
        </motion.div>
      )}

      {/* Charts + Trucks */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Monthly Trend */}
        <Card title="My Fuel Trend (6 months)" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data?.monthlyTrends ?? []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="driverFuel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
              <Area type="monotone" dataKey="totalFuel" stroke="#0ea5e9" strokeWidth={2}
                fill="url(#driverFuel)" name="Fuel (L)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Assigned Trucks */}
        <Card title="My Trucks">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : data?.assignedTrucks?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-slate-400">
              <Truck size={32} className="mb-2 text-slate-300" />
              <p className="text-sm">No trucks assigned</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data?.assignedTrucks?.map((t: any) => (
                <div key={t.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
                    <Truck size={16} className="text-sky-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900 text-sm">{t.code}</p>
                    <p className="text-xs text-slate-400">{t.model}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Odometer</p>
                    <p className="text-sm font-medium text-slate-900">
                      {t.currentOdometer?.toLocaleString()} km
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Logs */}
      <Card title="Recent Fuel Logs"
        action={<a href="/driver/fuel-logs" className="text-xs text-sky-500 hover:text-sky-600 font-medium">View all</a>}>
        <Table columns={recentColumns} data={data?.recentLogs ?? []} loading={loading}
          emptyMessage="No fuel logs yet. Add your first log!" />
      </Card>
    </div>
  )
}
