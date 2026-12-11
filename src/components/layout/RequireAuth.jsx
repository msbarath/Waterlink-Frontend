import { useEffect, useRef } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Droplets } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { ROLE_DASHBOARDS, ROUTES } from '@/constants'

function WrongRoleRedirect({ to }) {
  const toast = useToast()
  const notifiedRef = useRef(false)

  useEffect(() => {
    if (!notifiedRef.current) {
      notifiedRef.current = true
      toast('You do not have access to that area. Redirected to your dashboard.', 'warning')
    }
  }, [toast])

  return <Navigate to={to} replace />
}

export default function RequireAuth({ role, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--bg)] text-[var(--text)]">
        <div className="w-11 h-11 rounded-2xl bg-primary-600/10 text-primary-600 flex items-center justify-center animate-pulse">
          <Droplets size={24} aria-hidden="true" />
        </div>
        <div className="space-y-2 text-center">
          <div className="h-2.5 w-28 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse mx-auto" />
          <p className="text-xs text-[var(--muted)]">Preparing your workspace…</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (role && user.role !== role) {
    const target = ROLE_DASHBOARDS[user.role] || ROUTES.FORBIDDEN
    return <WrongRoleRedirect to={target} />
  }

  return children
}
