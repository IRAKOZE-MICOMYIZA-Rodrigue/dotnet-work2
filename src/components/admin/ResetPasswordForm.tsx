import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui'

const schema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type FormData = z.infer<typeof schema>

interface Props {
  driverName: string
  onSubmit: (password: string) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

export default function ResetPasswordForm({ driverName, onSubmit, onCancel, loading }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
  })

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(d.newPassword))} className="space-y-4">
      <p className="text-sm text-slate-500">
        Reset password for <span className="font-semibold text-slate-900">{driverName}</span>
      </p>

      {[
        { name: 'newPassword' as const, label: 'New Password', placeholder: 'Min 8 characters' },
        { name: 'confirmPassword' as const, label: 'Confirm Password', placeholder: 'Repeat password' },
      ].map((f) => (
        <div key={f.name}>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
          <input
            {...register(f.name)}
            type="password"
            placeholder={f.placeholder}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-slate-50
                       text-slate-900 placeholder-slate-400 outline-none
                       focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all
                       ${errors[f.name] ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-sky-300'}`}
          />
          {errors[f.name] && (
            <p className="text-red-500 text-xs mt-1">{errors[f.name]?.message}</p>
          )}
        </div>
      ))}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">Reset Password</Button>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  )
}
