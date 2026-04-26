import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Legend
} from 'recharts'
import {
  ShieldAlert, TrendingUp, Zap, Trophy,
  MapPin, Fuel, CloudRain, Weight, Route,
  ChevronDown, ChevronUp, Users, GitCompare
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import { analyticsService } from '../../services/analyticsService'
import api from '../../services/api'

const riskColors: Record<string, string> = {
  Low:      'bg-emerald-100 text-emerald-700 border-emerald-200',
  Medium:   'bg-amber-100 text-amber-700 border-amber-200',
  High:     'bg-orange-100 text-orange-700 border-orange-200',
  Critical: 'bg-red-100 text-red-700 border-red-200',
}

const trendColors: Record<string, string> = {
  Improving: 'text-emerald-600',
  Stable:    'text-sky-600',
  Worsening: 'text-red-600',
}

const badgeVariant = (badge: string): 'success' | 'info' | 'warning' | 'danger' => {
  if (badge === 'Top Performer') return 'success'
  if (badge === 'Good') return 'info'
  if (badge === 'Average') return 'warning'
  return 'danger'
}

interface SectionProps {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
}

function Section({ title, icon, children, defaultOpen = true }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <Card>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between -m-5 p-5 rounded-2xl
                   hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center text-sky-500">
            {icon}
          </div>
          <h3 className="font-semibold text-slate-900">{title}</h3>
        </div>
        {open ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
      </button>
      {open && <div className="mt-5">{children}</div>}
    </Card>
  )
}

export default function AnalyticsPage() {
  const [theft, setTheft] = useState<any[]>([])
  const [costPerKm, setCostPerKm] = useState<any[]>([])
  const [efficiency, setEfficiency] = useState<any[]>([])
  const [ranking, setRanking] = useState<any[]>([])
  const [stations, setStations] = useState<any[]>([])
  const [predictions, setPredictions] = useState<any[]>([])
  const [priceComp, setPriceComp] = useState<any[]>([])
  const [weather, setWeather] = useState<any[]>([])
  const [cargo, setCargo] = useState<any[]>([])
  const [routeEff, setRouteEff] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  // Driver Comparison
  const [allDrivers, setAllDrivers] = useState<any[]>([])
  const [selectedDriverIds, setSelectedDriverIds] = useState<number[]>([])
  const [comparison, setComparison] = useState<any[]>([])
  const [comparing, setComparing] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [t, c, e, r, s, p, pc, w, cg, re] = await Promise.all([
          analyticsService.getTheftDetection().catch(() => []),
          analyticsService.getCostPerKm().catch(() => []),
          analyticsService.getEfficiencyPredictions().catch(() => []),
          analyticsService.getDriverRanking().catch(() => []),
          analyticsService.getStationIntelligence().catch(() => []),
          analyticsService.getFuelPredictions().catch(() => []),
          analyticsService.getPriceComparison().catch(() => []),
          analyticsService.getWeatherImpact().catch(() => []),
          analyticsService.getCargoWeightImpact().catch(() => []),
          analyticsService.getRouteEfficiency().catch(() => []),
        ])
        setTheft(t); setCostPerKm(c); setEfficiency(e); setRanking(r)
        setStations(s); setPredictions(p); setPriceComp(pc)
        setWeather(w); setCargo(cg); setRouteEff(re)
        // Load drivers for comparison
        const driversRes = await api.get('/users/drivers').catch(() => ({ data: [] }))
        setAllDrivers(driversRes.data)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const handleCompare = async () => {
    if (selectedDriverIds.length < 2) return
    setComparing(true)
    try {
      const data = await analyticsService.getDriverComparison(selectedDriverIds)
      setComparison(data)
    } catch {}
    finally { setComparing(false) }
  }

  const toggleDriver = (id: number) => {
    setSelectedDriverIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
    setComparison([]) // reset comparison iyo driver ahindutse
  }

  return (
    <div className="space-y-4">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-slate-900">Analytics</h2>
        <p className="text-sm text-slate-500 mt-0.5">AI-powered fleet insights</p>
      </div>

      {/* 1. Theft Detection */}
      <Section title="Fuel Theft Detection" icon={<ShieldAlert size={16} />}>
        {theft.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">No data available</p>
        ) : (
          <div className="space-y-3">
            {theft.map((d: any, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-slate-900">{d.driverName}</p>
                    <span className="text-slate-400 text-xs">→ {d.truckCode}</span>
                  </div>
                  {d.reasons?.slice(0, 2).map((r: string, j: number) => (
                    <p key={j} className="text-xs text-slate-500">• {r}</p>
                  ))}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-bold text-slate-900">{d.score}</div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border
                                   ${riskColors[d.riskLevel] || riskColors.Low}`}>
                    {d.riskLevel}
                  </span>
                </div>
                {/* Score bar */}
                <div className="w-24 shrink-0">
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        d.score >= 70 ? 'bg-red-500' :
                        d.score >= 40 ? 'bg-orange-500' :
                        d.score >= 20 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${d.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 text-right">{d.score}/100</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Section>

      {/* 2. Fuel Fill-up Predictions */}
      <Section title="Fuel Fill-up Predictions" icon={<Fuel size={16} />}>
        {predictions.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">No prediction data available</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {predictions.map((p: any, i: number) => (
              <div key={i} className={`p-4 rounded-xl border ${
                p.urgencyLevel === 'Urgent' ? 'bg-red-50 border-red-200' :
                p.urgencyLevel === 'Soon' ? 'bg-amber-50 border-amber-200' :
                'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-slate-900">{p.truckCode}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    p.urgencyLevel === 'Urgent' ? 'bg-red-100 text-red-700' :
                    p.urgencyLevel === 'Soon' ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {p.urgencyLevel}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{p.message}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>~{p.predictedFuelNeeded}L needed</span>
                  <span>{new Date(p.predictedRefuelDate).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* 3. Cost per KM Trends */}
      <Section title="Cost per KM Trends" icon={<TrendingUp size={16} />}>
        {costPerKm.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">No data available</p>
        ) : (
          <div className="space-y-4">
            {costPerKm.slice(0, 4).map((t: any, i: number) => (
              <div key={i} className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium text-slate-900">{t.truckCode}</p>
                    <p className="text-xs text-slate-500">{t.model}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${trendColors[t.trend]}`}>{t.trend}</p>
                    <p className="text-xs text-slate-500">{t.changePercent > 0 ? '+' : ''}{t.changePercent}%</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mb-3">{t.alertMessage}</p>
                {t.history?.length > 0 && (
                  <ResponsiveContainer width="100%" height={80}>
                    <LineChart data={t.history} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <Line type="monotone" dataKey="costPerKm" stroke="#0ea5e9"
                        strokeWidth={2} dot={false} />
                      <Tooltip
                        contentStyle={{ borderRadius: 8, border: 'none', fontSize: 11 }}
                        formatter={(v: any) => [`$${v}`, 'Cost/km']}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* 4. Efficiency Predictions */}
      <Section title="Efficiency Predictions" icon={<Zap size={16} />} defaultOpen={false}>
        {efficiency.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">Need at least 3 fuel logs per truck</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {efficiency.map((e: any, i: number) => (
              <div key={i} className={`p-4 rounded-xl border ${
                e.status === 'Critical' ? 'bg-red-50 border-red-200' :
                e.status === 'Declining' ? 'bg-amber-50 border-amber-200' :
                'bg-emerald-50 border-emerald-200'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-slate-900">{e.truckCode}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    e.status === 'Critical' ? 'bg-red-100 text-red-700' :
                    e.status === 'Declining' ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {e.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mb-2">{e.recommendation}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Current: <strong>{e.currentAvgMileage} km/L</strong></span>
                  <span className="text-slate-500">Predicted: <strong>{e.predictedNextMonthMileage} km/L</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* 5. Driver Ranking */}
      <Section title="Driver Ranking" icon={<Trophy size={16} />} defaultOpen={false}>
        {ranking.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">No ranking data available</p>
        ) : (
          <div className="space-y-2">
            {ranking.map((d: any) => (
              <div key={d.driverId}
                className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                  d.rank === 1 ? 'bg-amber-100 text-amber-700' :
                  d.rank === 2 ? 'bg-slate-200 text-slate-700' :
                  d.rank === 3 ? 'bg-orange-100 text-orange-700' :
                  'bg-slate-100 text-slate-500'
                }`}>
                  {d.rank}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 text-sm">{d.driverName}</p>
                  <p className="text-xs text-slate-400">
                    {d.avgMileage} km/L · {d.totalLogs} logs · {d.suspiciousCount} suspicious
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-slate-900">{d.score}</p>
                  <Badge label={d.badge} variant={badgeVariant(d.badge)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* 6. Driver Comparison */}
      <Section title="Driver Comparison" icon={<GitCompare size={16} />} defaultOpen={false}>
        <div className="space-y-4">
          {/* Driver selector */}
          <div>
            <p className="text-xs font-medium text-slate-600 mb-2">
              Select 2+ drivers to compare:
            </p>
            <div className="flex flex-wrap gap-2">
              {allDrivers.filter((d: any) => d.isActive).map((d: any) => (
                <button key={d.id} onClick={() => toggleDriver(d.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                    selectedDriverIds.includes(d.id)
                      ? 'bg-sky-500 text-white border-sky-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                  }`}>
                  {d.name}
                </button>
              ))}
            </div>
            {allDrivers.length === 0 && (
              <p className="text-slate-400 text-xs">No drivers found</p>
            )}
          </div>

          <Button
            onClick={handleCompare}
            loading={comparing}
            disabled={selectedDriverIds.length < 2}
            icon={Users}
            size="sm"
          >
            Compare ({selectedDriverIds.length} selected)
          </Button>

          {/* Comparison Results */}
          {comparison.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {comparison.map((d: any, i: number) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0">
                        <span className="text-sky-600 font-bold text-sm">{d.driverName?.charAt(0)}</span>
                      </div>
                      <p className="font-semibold text-slate-900 text-sm">{d.driverName}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {[
                        { label: 'Avg Mileage', value: `${d.avgMileage} km/L`, color: 'text-sky-600' },
                        { label: 'Total Logs', value: d.totalLogs },
                        { label: 'Total Cost', value: `$${d.totalCost}` },
                        { label: 'Cost/km', value: `$${d.costPerKm}` },
                        { label: 'Total Fuel', value: `${d.totalFuel}L` },
                        { label: 'Suspicious', value: d.suspiciousCount,
                          color: d.suspiciousCount > 0 ? 'text-red-600' : 'text-emerald-600' },
                      ].map(s => (
                        <div key={s.label} className="bg-white rounded-lg p-2">
                          <p className="text-slate-400">{s.label}</p>
                          <p className={`font-bold mt-0.5 ${(s as any).color || 'text-slate-900'}`}>{s.value}</p>
                        </div>
                      ))}
                    </div>
                    {/* Mini mileage trend */}
                    {d.mileageTrend?.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs text-slate-400 mb-1">Mileage trend</p>
                        <div className="flex items-end gap-0.5 h-8">
                          {d.mileageTrend.map((m: any) => {
                            const max = Math.max(...d.mileageTrend.map((x: any) => x.avgMileage))
                            const h = max > 0 ? (m.avgMileage / max) * 100 : 0
                            return (
                              <div key={m.month} className="flex-1 bg-sky-400 rounded-t-sm"
                                style={{ height: `${h}%` }}
                                title={`${m.month}: ${m.avgMileage} km/L`} />
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* 7. Station Intelligence */}
      <Section title="Station Intelligence" icon={<MapPin size={16} />} defaultOpen={false}>
        {stations.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">No station data - add station names to fuel logs</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {stations.map((s: any, i: number) => (
              <div key={i} className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-slate-900 text-sm">{s.stationName}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    s.priceRating === 'Cheap' ? 'bg-emerald-100 text-emerald-700' :
                    s.priceRating === 'Expensive' ? 'bg-red-100 text-red-700' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {s.priceRating}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                  <span>Visits: <strong className="text-slate-900">{s.totalVisits}</strong></span>
                  <span>Avg: <strong className="text-slate-900">${s.avgPrice}/L</strong></span>
                  <span>Min: <strong className="text-emerald-600">${s.minPrice}</strong></span>
                  <span>Max: <strong className="text-red-600">${s.maxPrice}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* 7. Price Comparison */}
      <Section title="Price Comparison by Month" icon={<TrendingUp size={16} />} defaultOpen={false}>
        {priceComp.filter((p: any) => p.ourAvgPrice > 0).length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">No price data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={priceComp.filter((p: any) => p.ourAvgPrice > 0)}
              margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
              <Legend />
              <Bar dataKey="ourAvgPrice" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Our Avg Price" />
              <Bar dataKey="avgMarketPrice" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Market Price" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Section>

      {/* 8. Weather + Cargo Impact */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Section title="Weather Impact" icon={<CloudRain size={16} />} defaultOpen={false}>
          {weather.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4">No weather data - add weather to fuel logs</p>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weather} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="weatherCondition" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
                <Bar dataKey="avgMileage" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Avg Mileage (km/L)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Section>

        <Section title="Cargo Weight Impact" icon={<Weight size={16} />} defaultOpen={false}>
          {cargo.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4">No cargo data - add cargo weight to fuel logs</p>
          ) : (
            <div className="space-y-3">
              {cargo.map((c: any, i: number) => (
                <div key={i} className="p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-slate-900">{c.weightCategory}</p>
                    <p className="text-sm font-bold text-sky-600">{c.avgMileage} km/L</p>
                  </div>
                  <p className="text-xs text-slate-500">{c.insight}</p>
                  <div className="flex gap-4 mt-1 text-xs text-slate-400">
                    <span>{c.totalLogs} logs</span>
                    <span>{c.avgFuelPer100Km}L/100km</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      {/* 9. Route Efficiency */}
      <Section title="Route Efficiency" icon={<Route size={16} />} defaultOpen={false}>
        {routeEff.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">No route data - add route type to fuel logs</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {routeEff.map((r: any, i: number) => (
              <div key={i} className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-slate-900">{r.truckCode}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    r.consistencyRating === 'Consistent' ? 'bg-emerald-100 text-emerald-700' :
                    r.consistencyRating === 'Variable' ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {r.consistencyRating}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="text-center">
                    <p className="text-slate-400">Best</p>
                    <p className="font-bold text-emerald-600">{r.bestMileage}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-slate-400">Avg</p>
                    <p className="font-bold text-sky-600">{r.avgMileage}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-slate-400">Worst</p>
                    <p className="font-bold text-red-600">{r.worstMileage}</p>
                  </div>
                </div>
                {r.bestWeather && (
                  <p className="text-xs text-slate-400 mt-2">
                    Best in: {r.bestWeather} · Worst in: {r.worstWeather}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  )
}
