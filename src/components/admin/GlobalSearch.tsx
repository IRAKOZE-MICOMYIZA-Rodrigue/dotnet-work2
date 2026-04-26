import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Truck, Users, Route, Fuel, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../services/api'

interface SearchResult {
  id: number
  type: 'truck' | 'driver' | 'trip' | 'fuellog'
  title: string
  subtitle: string
  path: string
}

export default function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (query.length < 2) { setResults([]); return }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const [trucks, drivers, trips] = await Promise.all([
          api.get('/trucks').catch(() => ({ data: [] })),
          api.get('/users/drivers').catch(() => ({ data: [] })),
          api.get('/trips').catch(() => ({ data: [] })),
        ])

        const q = query.toLowerCase()
        const found: SearchResult[] = []

        // Trucks
        trucks.data.filter((t: any) =>
          t.code?.toLowerCase().includes(q) ||
          t.model?.toLowerCase().includes(q) ||
          t.licensePlate?.toLowerCase().includes(q)
        ).slice(0, 3).forEach((t: any) => found.push({
          id: t.id, type: 'truck',
          title: t.code,
          subtitle: `${t.model} · ${t.licensePlate}`,
          path: '/admin/trucks'
        }))

        // Drivers
        drivers.data.filter((d: any) =>
          d.name?.toLowerCase().includes(q) ||
          d.email?.toLowerCase().includes(q)
        ).slice(0, 3).forEach((d: any) => found.push({
          id: d.id, type: 'driver',
          title: d.name,
          subtitle: d.email,
          path: '/admin/drivers'
        }))

        // Trips
        trips.data.filter((t: any) =>
          t.origin?.toLowerCase().includes(q) ||
          t.destination?.toLowerCase().includes(q) ||
          t.driverName?.toLowerCase().includes(q) ||
          t.truckCode?.toLowerCase().includes(q)
        ).slice(0, 3).forEach((t: any) => found.push({
          id: t.id, type: 'trip',
          title: `Trip #${t.id}: ${t.origin} → ${t.destination}`,
          subtitle: `${t.truckCode} · ${t.driverName} · ${t.status}`,
          path: '/admin/trips'
        }))

        setResults(found)
      } finally {
        setLoading(false)
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [query])

  const handleSelect = (result: SearchResult) => {
    navigate(result.path)
    setQuery('')
    setOpen(false)
  }

  const icons = {
    truck: <Truck size={14} className="text-sky-500" />,
    driver: <Users size={14} className="text-violet-500" />,
    trip: <Route size={14} className="text-amber-500" />,
    fuellog: <Fuel size={14} className="text-emerald-500" />,
  }

  return (
    <div className="relative">
      <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200
                      rounded-xl px-3 py-2 w-56 focus-within:ring-2 focus-within:ring-sky-400
                      focus-within:border-transparent transition-all">
        <Search size={15} className="text-slate-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search..."
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          className="bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none w-full"
        />
        {query && (
          <button onClick={() => { setQuery(''); setResults([]) }}>
            <X size={13} className="text-slate-400 hover:text-slate-600" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && query.length >= 2 && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="absolute top-12 left-0 w-80 bg-white rounded-2xl shadow-xl
                         border border-slate-100 z-50 overflow-hidden"
            >
              {loading ? (
                <div className="flex items-center justify-center py-6">
                  <div className="w-5 h-5 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : results.length === 0 ? (
                <div className="py-6 text-center text-slate-400 text-sm">
                  No results for "{query}"
                </div>
              ) : (
                <div className="py-2">
                  {results.map((r, i) => (
                    <button key={i} onClick={() => handleSelect(r)}
                      className="w-full flex items-center gap-3 px-4 py-2.5
                                 hover:bg-slate-50 transition-colors text-left">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                        {icons[r.type]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{r.title}</p>
                        <p className="text-xs text-slate-400 truncate">{r.subtitle}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
