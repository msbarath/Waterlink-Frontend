import { Link } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROLE_DASHBOARDS, ROUTES } from '@/constants'
import { useDocumentTitle } from '@/hooks'
import Button from '@/components/ui/Button'

export default function Forbidden() {
  useDocumentTitle('Access Denied')
  const { user } = useAuth()
  const target = user ? ROLE_DASHBOARDS[user.role] || ROUTES.HOME : ROUTES.HOME

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
          <ShieldAlert size={28} aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">Error 403</p>
          <h1 className="text-2xl font-bold text-[var(--text)] mt-1">Access Denied</h1>
          <p className="text-sm text-[var(--muted)] mt-2">
            You do not have permission to view this page with your current account role.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Link to={target}>
            <Button>
              <ArrowLeft size={16} aria-hidden="true" />
              {user ? 'Go to My Dashboard' : 'Back to Home'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
