import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import LoginLeftPanel from '../../components/auth/LoginLeftPanel'
import LoginForm from '../../components/auth/LoginForm'
import { useAuthStore } from '../../store/authStore'

export default function LoginPage() {
  const { isAuthenticated, user } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated && user) {
      const routes = { admin: '/admin', manager: '/manager', driver: '/driver' }
      navigate(routes[user.role] || '/dashboard', { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  return (
    <motion.div
      className="min-h-screen flex bg-slate-100 p-4 lg:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Outer card wrapper with rounded corners + shadow */}
      <div className="flex w-full rounded-2xl overflow-hidden shadow-2xl">
        {/* Left Panel - Image */}
        <LoginLeftPanel />
        {/* Right Panel - Form */}
        <LoginForm />
      </div>
    </motion.div>
  )
}
