import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lightbulb, Loader2, AlertTriangle } from 'lucide-react'
import { Button } from '../ui'
import { tripService } from '../../services/tripService'
import type { Truck, Driver, CreateTripDto, TripSuggestion, Trip } from '../../types'

const today = new Date().toISOString().split('T')[0]
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]

const schema = z.object({
  truckId: z.coerce.number().min(1, 'Select a truck'),
  driverId: z.coerce.number().min(1, 'Select a driver'),
  origin: z.string().min(2, 'Origin is required'),
  destination: z.string().min(2, 'Destination is required'),
  fuelAllocation: z.coerce.number().min(1, 'Fuel allocation is required'),
  startDate: z.string().min(1, 'Start date is required').refine(v => v === today, 'Start date must be today'),
  endDate: z.string().optional().refine(v => !v || v === today || v === tomorrow, 'End date must be today or tomorrow'),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  trucks: Truck[]
  drivers: Driver[]
  onSubmit: (data: CreateTripDto) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

export default function TripForm({ trucks, drivers, onSubmit, onCancel, loading }: Props) {
  const [suggestion, setSuggestion] = useState<TripSuggestion | null>(null)
  const [loadingSuggestion, setLoadingSuggestion] = useState(false)
  const [driverActiveTrips, setDriverActiveTrips] = useState<Record<number, Trip | null>>({})

  // Load active trips per driver
  useEffect(() => {
    const loadDriverTrips = async () => {
      const activeDrivers = drivers.filter(d => d.isActive)
      const results: Record<number, Trip | null> = {}
      await Promise.all(activeDrivers.map(async d => {
        try {
          const trips = await tripService.getAll().catch(() => [])
          const active = trips.find((t: Trip) =>
            t.driverId === d.id && (t.status === 'Planned' || t.status === 'Active')
          )
          results[d.id] = active || null
        } catch {
          results[d.id] = null
        }
      }))
      setDriverActiveTrips(results)
    }
    if (drivers.length > 0) loadDriverTrips()
  }, [drivers])

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: { fuelAllocation: 0 }
  })

  const truckId = watch('truckId')
  const origin = watch('origin')
  const destination = watch('destination')

  // Auto suggestion iyo truck + origin + destination bishyizweho
  useEffect(() => {
    if (!truckId || !origin || !destination || origin.length < 3 || destination.length < 3) return

    const timer = setTimeout(async () => {
      setLoadingSuggestion(true)
      const s = await tripService.getSuggestion(Number(truckId), origin, destination)
      setSuggestion(s)
      setLoadingSuggestion(false)
    }, 800)

    return () => clearTimeout(timer)
  }, [truckId, origin, destination])

  const applySuggestion = () => {
    if (suggestion) setValue('fuelAllocation', suggestion.suggestedAllocation)
  }

  const handleFormSubmit = (data: FormData) => onSubmit(data as CreateTripDto)

  const inputClass = (hasError: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm bg-slate-50 text-slate-900
     placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-400
     focus:border-transparent transition-all duration-200
     ${hasError ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-sky-300'}`

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Truck + Driver */}
      <div className="grid grid-cols-2 gap-4">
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

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Driver</label>
          <select {...register('driverId')} className={inputClass(!!errors.driverId)}>
            <option value="">Select driver...</option>
            {drivers.filter(d => d.isActive).map(d => {
              const activeTrip = driverActiveTrips[d.id]
              return (
                <option key={d.id} value={d.id} disabled={!!activeTrip}>
                  {d.name}{activeTrip ? ` (has active trip #${activeTrip.id})` : ''}
                </option>
              )
            })}
          </select>
          {errors.driverId && <p className="text-red-500 text-xs mt-1">{errors.driverId.message}</p>}
          {/* Warning niba driver watoranijwe afite trip */}
          {watch('driverId') && driverActiveTrips[Number(watch('driverId'))] && (
            <div className="mt-1.5 flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700">
                This driver has an ongoing trip #{driverActiveTrips[Number(watch('driverId'))]?.id}
                ({driverActiveTrips[Number(watch('driverId'))]?.origin} →{' '}
                {driverActiveTrips[Number(watch('driverId'))]?.destination},
                Status: {driverActiveTrips[Number(watch('driverId'))]?.status}).
                Complete or cancel it first.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Origin + Destination */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Origin</label>
          <input
            {...register('origin')}
            placeholder="e.g. Kigali"
            className={inputClass(!!errors.origin)}
          />
          {errors.origin && <p className="text-red-500 text-xs mt-1">{errors.origin.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Destination</label>
          <input
            {...register('destination')}
            placeholder="e.g. Dar es Salaam"
            className={inputClass(!!errors.destination)}
          />
          {errors.destination && <p className="text-red-500 text-xs mt-1">{errors.destination.message}</p>}
        </div>
      </div>

      {/* Fuel Allocation + Suggestion */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Fuel Allocation (L)
        </label>
        <div className="relative">
          <input
            {...register('fuelAllocation')}
            type="number"
            placeholder="e.g. 420"
            className={inputClass(!!errors.fuelAllocation)}
          />
          {loadingSuggestion && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Loader2 size={16} className="animate-spin text-slate-400" />
            </div>
          )}
        </div>
        {errors.fuelAllocation && (
          <p className="text-red-500 text-xs mt-1">{errors.fuelAllocation.message}</p>
        )}

        {/* Suggestion Banner */}
        {suggestion && (
          <div className="mt-2 flex items-center justify-between p-3 bg-sky-50
                          border border-sky-200 rounded-xl">
            <div className="flex items-center gap-2">
              <Lightbulb size={15} className="text-sky-500 shrink-0" />
              <div>
                <p className="text-xs font-medium text-sky-700">
                  Suggestion: {suggestion.suggestedAllocation}L
                </p>
                <p className="text-xs text-sky-500">
                  Based on {suggestion.pastTripsCount} past trips
                  (avg {suggestion.avgFuelUsed}L)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={applySuggestion}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700
                         bg-sky-100 hover:bg-sky-200 px-2.5 py-1 rounded-lg transition-colors"
            >
              Apply
            </button>
          </div>
        )}
      </div>

      {/* Start + End Date */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
          <input
            {...register('startDate')}
            type="date"
            min={today}
            max={today}
            className={inputClass(!!errors.startDate)}
          />
          {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            End Date <span className="text-slate-400">(optional)</span>
          </label>
          <input
            {...register('endDate')}
            type="date"
            min={today}
            max={tomorrow}
            className={inputClass(!!errors.endDate)}
          />
          {errors.endDate && <p className="text-red-500 text-xs mt-1">{errors.endDate.message}</p>}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Notes <span className="text-slate-400">(optional)</span>
        </label>
        <textarea
          {...register('notes')}
          rows={2}
          placeholder="Any additional notes..."
          className={`${inputClass(false)} resize-none`}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">Create Trip</Button>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  )
}
