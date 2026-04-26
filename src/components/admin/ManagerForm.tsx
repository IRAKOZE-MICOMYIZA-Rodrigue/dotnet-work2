import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui'
import type { CreateManagerDto } from '../../types'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type FormData = z.infer<typeof schema>

interface Props {
  onSubmit: (data: CreateManagerDto) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

export default function ManagerForm({ onSubmit, onCancel, loading }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
  })

  const handleFormSubmit = (data: FormData) => onSubmit(data as CreateManagerDto)

  const fields = [
    { name: 'name' as const, label: 'Full Name', placeholder: 'Alice Manager', type: 'text' },
    { name: 'email' as const, label: 'Email', placeholder: 'alice@example.com', type: 'email' },
    { name: 'password' as const, label: 'Password', placeholder: 'Min 8 characters', type: 'password' },
  ]

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {fields.map((f) => (
        <div key={f.name}>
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

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">
          Create Manager
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  )
}
