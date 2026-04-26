import { useEffect, useState } from 'react'
import { Truck, Gauge, Fuel } from 'lucide-react'
import { Card, PageHeader } from '../../components/ui'
import api from '../../services/api'

export default function DriverTrucksPage() {
  const [trucks, setTrucks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/trucks/assigned')
      .then(r => setTrucks(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex justify-center py-16">
      <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <PageHeader title="My Trucks" subtitle={`${trucks.length} truck(s) assigned to you`} />

      {trucks.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Truck size={48} className="mb-3 text-slate-300" />
            <p className="text-sm font-medium">No trucks assigned yet</p>
            <p className="text-xs mt-1">Contact your admin to get a truck assigned</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {trucks.map((t: any) => (
            <Card key={t.id}>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center shrink-0">
                  <Truck size={28} className="text-sky-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 text-lg">{t.code}</h3>
                  <p className="text-slate-500 text-sm">{t.model}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{t.licensePlate}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Gauge size={13} className="text-slate-400" />
                    <p className="text-xs text-slate-500">Odometer</p>
                  </div>
                  <p className="font-bold text-slate-900">{t.currentOdometer?.toLocaleString()} km</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Fuel size={13} className="text-slate-400" />
                    <p className="text-xs text-slate-500">Tank</p>
                  </div>
                  <p className="font-bold text-slate-900">{t.tankCapacity}L</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
                                 bg-emerald-100 text-emerald-700 text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
