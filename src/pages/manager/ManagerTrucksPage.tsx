import { useEffect, useState } from 'react'
import { Truck } from 'lucide-react'
import { Badge, Card, PageHeader, Table } from '../../components/ui'
import { truckService } from '../../services/truckService'
import type { Truck as TruckType } from '../../types'

export default function ManagerTrucksPage() {
  const [trucks, setTrucks] = useState<TruckType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    truckService.getAll()
      .then(setTrucks)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const activeTrucks = trucks.filter(t => !t.isDeleted).length

  const columns = [
    {
      key: 'code', label: 'Truck',
      render: (t: TruckType) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-50 flex items-center justify-center">
            <Truck size={16} className="text-sky-500" />
          </div>
          <span className="font-semibold text-slate-900">{t.code}</span>
        </div>
      )
    },
    { key: 'model', label: 'Model' },
    { key: 'licensePlate', label: 'License Plate' },
    { key: 'currentOdometer', label: 'Odometer', render: (t: TruckType) => `${t.currentOdometer.toLocaleString()} km` },
    { key: 'tankCapacity', label: 'Tank', render: (t: TruckType) => `${t.tankCapacity}L` },
    {
      key: 'isDeleted', label: 'Status',
      render: (t: TruckType) => t.isDeleted
        ? <Badge label="Deleted" variant="danger" />
        : <Badge label="Active" variant="success" />
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Trucks" subtitle={`${activeTrucks} active trucks`} />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total', value: trucks.length, color: 'bg-sky-50 text-sky-700' },
          { label: 'Active', value: activeTrucks, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Deleted', value: trucks.filter(t => t.isDeleted).length, color: 'bg-red-50 text-red-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>
      <Card>
        <Table columns={columns} data={trucks} loading={loading} emptyMessage="No trucks found" />
      </Card>
    </div>
  )
}
