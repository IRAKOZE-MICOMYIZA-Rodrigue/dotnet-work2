import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui'
import type { Truck, CreateTruckDto } from '../../types'

const schema = z.object({
  code: z.string().min(2, 'Code is required'),
  model: z.string().min(2, 'Model is required'),
  plate: z.string().min(2, 'License plate is required'),
  lastOdometer: z.coerce.number().min(0, 'Odometer must be positive'),
  tankCapacity: z.coerce.number().min(50, 'Min 50L').max(1000, 'Max 1000L'),
})

type FormData = z.infer<typeof schema>

interface Props {
  truck?: Truck | null
  onSubmit: (data: CreateTruckDto) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

export default function TruckForm({ truck, onSubmit, onCancel, loading }: Props) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      code: '',
      model: '',
      plate: '',
      lastOdometer: 0,
      tankCapacity: 200,
    }
  })

  useEffect(() => {
    if (truck) {
      reset({
        code: truck.code,
        model: truck.model,
        plate: truck.licensePlate,
        lastOdometer: truck.currentOdometer,
        tankCapacity: truck.tankCapacity,
      })
    } else {
      reset({ code: '', model: '', plate: '', lastOdometer: 0, tankCapacity: 200 })
    }
  }, [truck, reset])

  const handleFormSubmit = (data: FormData) => {
    return onSubmit(data as CreateTruckDto)
  }

  const fields = [
    { name: 'code' as const, label: 'Truck Code', placeholder: 'e.g. TRK-001', type: 'text' },
    { name: 'model' as const, label: 'Model', placeholder: 'e.g. Volvo FH16', type: 'text' },
    { name: 'plate' as const, label: 'License Plate', placeholder: 'e.g. RAB 123A', type: 'text' },
    { name: 'lastOdometer' as const, label: 'Current Odometer (km)', placeholder: '0', type: 'number' },
    { name: 'tankCapacity' as const, label: 'Tank Capacity (L)', placeholder: '200', type: 'number' },
  ]

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.name} className={f.name === 'model' ? 'col-span-2' : ''}>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {f.label}
            </label>
            <input
              {...register(f.name)}
              type={f.type}
              placeholder={f.placeholder}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-slate-50
                         text-slate-900 placeholder-slate-400 outline-none
                         focus:ring-2 focus:ring-sky-400 focus:border-transparent
                         transition-all duration-200
                         ${errors[f.name] ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-sky-300'}`}
            />
            {errors[f.name] && (
              <p className="text-red-500 text-xs mt-1">{errors[f.name]?.message}</p>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">
          {truck ? 'Update Truck' : 'Create Truck'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  )
}
