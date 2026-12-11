import { Link, useRouteError } from 'react-router-dom'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import Button from '@/components/ui/Button'

export default function RouteError() {
  const error = useRouteError()

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
          <AlertTriangle size={28} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Unable to load this page</h1>
          <p className="text-sm text-[var(--muted)] mt-2">
            {error?.statusText || error?.message || 'An unexpected navigation error occurred.'}
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RotateCcw size={15} aria-hidden="true" />
            Retry
          </Button>
          <Link to="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
