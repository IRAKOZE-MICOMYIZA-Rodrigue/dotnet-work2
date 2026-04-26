import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Star, Award, MessageSquare, KeyRound, User, CheckCircle, XCircle } from 'lucide-react'
import { Badge, Button, Card, PageHeader } from '../../components/ui'
import api from '../../services/api'
import { useAuthStore } from '../../store/authStore'

const profileSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'Min 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: "Passwords don't match", path: ['confirmPassword']
})

type ProfileData = z.infer<typeof profileSchema>
type PasswordData = z.infer<typeof passwordSchema>

const badgeVariant = (badge: string): 'success' | 'info' | 'warning' | 'danger' => {
  if (badge === 'Top Performer') return 'success'
  if (badge === 'Good') return 'info'
  if (badge === 'Average') return 'warning'
  return 'danger'
}

const noteCategoryVariant = (cat: string): 'info' | 'danger' | 'success' => {
  if (cat === 'Warning') return 'danger'
  if (cat === 'Commendation') return 'success'
  return 'info'
}

export default function DriverProfilePage() {
  const { user, setAuth, token, refreshToken } = useAuthStore()
  const [performance, setPerformance] = useState<any>(null)
  const [notes, setNotes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } =
    useForm<ProfileData>({
      resolver: zodResolver(profileSchema) as any,
      defaultValues: { name: user?.name || '', email: user?.email || '' }
    })

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors } } =
    useForm<PasswordData>({ resolver: zodResolver(passwordSchema) as any })

  useEffect(() => {
    Promise.all([
      api.get('/profile/performance').catch(() => ({ data: null })),
      api.get('/profile/notes').catch(() => ({ data: [] })),
    ]).then(([p, n]) => {
      setPerformance(p.data)
      setNotes(n.data)
    }).finally(() => setLoading(false))
  }, [])

  const handleUpdateProfile = async (data: ProfileData) => {
    setSavingProfile(true)
    try {
      const res = await api.put('/profile', data)
      if (user && token && refreshToken) {
        setAuth({ ...user, name: res.data.name, email: res.data.email }, token, refreshToken)
      }
      showToast('Profile updated successfully')
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to update profile', 'error')
    } finally { setSavingProfile(false) }
  }

  const handleChangePassword = async (data: PasswordData) => {
    setSavingPassword(true)
    try {
      await api.put('/profile/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      })
      showToast('Password changed successfully')
      resetPwd()
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to change password', 'error')
    } finally { setSavingPassword(false) }
  }

  const inputClass = (hasError: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm bg-slate-50 text-slate-900
     placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-400
     focus:border-transparent transition-all
     ${hasError ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-sky-300'}`

  return (
    <div className="space-y-6">
      {toast && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium
                      flex items-center gap-2 ${toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
          {toast.type === 'success' ? <CheckCircle size={16} /> : <XCircle size={16} />}
          {toast.msg}
        </motion.div>
      )}

      <PageHeader title="My Profile" subtitle="Manage your account and view performance" />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="xl:col-span-2 space-y-4">
          {/* Profile Form */}
          <Card title="Personal Information">
            <form onSubmit={handleProfile(handleUpdateProfile)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Full Name</label>
                  <input {...regProfile('name')} className={inputClass(!!profileErrors.name)} />
                  {profileErrors.name && <p className="text-red-500 text-xs mt-1">{profileErrors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Email</label>
                  <input {...regProfile('email')} type="email" className={inputClass(!!profileErrors.email)} />
                  {profileErrors.email && <p className="text-red-500 text-xs mt-1">{profileErrors.email.message}</p>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Role</label>
                <input value="Driver" disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-100 text-slate-500" />
              </div>
              <Button type="submit" loading={savingProfile} icon={User}>Save Changes</Button>
            </form>
          </Card>

          {/* Change Password */}
          <Card title="Change Password">
            <form onSubmit={handlePwd(handleChangePassword)} className="space-y-4">
              {[
                { name: 'currentPassword' as const, label: 'Current Password' },
                { name: 'newPassword' as const, label: 'New Password' },
                { name: 'confirmPassword' as const, label: 'Confirm New Password' },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">{f.label}</label>
                  <input {...regPwd(f.name)} type="password" placeholder="••••••••"
                    className={inputClass(!!pwdErrors[f.name])} />
                  {pwdErrors[f.name] && <p className="text-red-500 text-xs mt-1">{pwdErrors[f.name]?.message}</p>}
                </div>
              ))}
              <Button type="submit" loading={savingPassword} icon={KeyRound} variant="secondary">
                Change Password
              </Button>
            </form>
          </Card>

          {/* Manager Notes */}
          <Card title="Notes from Manager">
            {loading ? (
              <div className="flex justify-center py-6">
                <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : notes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                <MessageSquare size={32} className="mb-2 text-slate-300" />
                <p className="text-sm">No notes from manager yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notes.map((note: any) => (
                  <div key={note.id} className="p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge label={note.category} variant={noteCategoryVariant(note.category)} />
                      <span className="text-xs text-slate-400">
                        by {note.managerName} · {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{note.note}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column - Performance */}
        <div className="space-y-4">
          {/* Avatar Card */}
          <Card>
            <div className="flex flex-col items-center py-4">
              <div className="w-20 h-20 rounded-full bg-sky-500 flex items-center justify-center mb-3">
                <span className="text-white text-3xl font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 text-lg">{user?.name}</h3>
              <p className="text-slate-500 text-sm">{user?.email}</p>
              <span className="mt-2 px-3 py-1 bg-sky-100 text-sky-700 rounded-full text-xs font-medium">
                Driver
              </span>
            </div>
          </Card>

          {/* Performance Card */}
          <Card title="My Performance">
            {loading ? (
              <div className="flex justify-center py-6">
                <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : !performance ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                <Award size={32} className="mb-2 text-slate-300" />
                <p className="text-sm text-center">No performance data yet. Add fuel logs to see your score.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Score */}
                <div className="text-center p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Star size={20} className="text-amber-400 fill-amber-400" />
                    <span className="text-4xl font-bold text-slate-900">{performance.score}</span>
                  </div>
                  <Badge label={performance.badge} variant={badgeVariant(performance.badge)} />
                  <p className="text-xs text-slate-400 mt-2">Rank #{performance.rank}</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Total Logs', value: performance.totalLogs },
                    { label: 'Avg Mileage', value: `${performance.avgMileage} km/L` },
                    { label: 'Total Cost', value: `$${performance.totalCost?.toLocaleString()}` },
                    { label: 'Flagged', value: performance.suspiciousCount,
                      color: performance.suspiciousCount > 0 ? 'text-red-600' : 'text-emerald-600' },
                  ].map(s => (
                    <div key={s.label} className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500">{s.label}</p>
                      <p className={`text-base font-bold mt-0.5 ${(s as any).color || 'text-slate-900'}`}>
                        {s.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Mileage Trend */}
                {performance.mileageTrend?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-slate-600 mb-2">Mileage Trend</p>
                    <div className="flex items-end gap-1 h-12">
                      {performance.mileageTrend.map((m: any) => {
                        const max = Math.max(...performance.mileageTrend.map((x: any) => x.avgMileage))
                        const h = max > 0 ? (m.avgMileage / max) * 100 : 0
                        return (
                          <div key={m.month} className="flex-1 flex flex-col items-center gap-0.5">
                            <div className="w-full bg-sky-400 rounded-t-sm"
                              style={{ height: `${h}%` }}
                              title={`${m.month}: ${m.avgMileage} km/L`} />
                            <span className="text-xs text-slate-400">{m.month?.slice(5)}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
