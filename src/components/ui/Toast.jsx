import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'
import clsx from 'clsx'

const icons = { success: CheckCircle, error: XCircle, warning: AlertCircle, info: Info }
const styles = {
  success: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/90 dark:border-emerald-800 dark:text-emerald-100',
  error: 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/90 dark:border-red-800 dark:text-red-100',
  warning: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/90 dark:border-amber-800 dark:text-amber-100',
  info: 'bg-sky-50 border-sky-200 text-sky-900 dark:bg-sky-950/90 dark:border-sky-800 dark:text-sky-100',
}

export function Toast({ toasts, remove, pause, resume }) {
  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const Icon = icons[t.type] || Info
        return (
          <div
            key={t.id}
            role="status"
            onMouseEnter={() => pause?.(t.id)}
            onMouseLeave={() => resume?.(t.id)}
            className={clsx(
              'flex items-start gap-3 p-3.5 rounded-xl border shadow-lg transition-all duration-200',
              styles[t.type] || styles.info
            )}
          >
            <Icon size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p className="text-sm font-medium flex-1 leading-snug">{t.message}</p>
            <button
              type="button"
              onClick={() => remove(t.id)}
              aria-label="Dismiss notification"
              className="shrink-0 p-0.5 rounded opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
            >
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
