import { forwardRef, useId } from 'react'
import { Calendar } from 'lucide-react'
import clsx from 'clsx'

const DatePicker = forwardRef(function DatePicker({ label, error, min, className, id, ...props }, ref) {
  const genId = useId()
  const inputId = id || genId
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--text)]">
          {label}
        </label>
      )}
      <div className="relative">
        <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none" aria-hidden="true" />
        <input
          id={inputId}
          ref={ref}
          type="date"
          min={min ?? today}
          className={clsx(
            'w-full pl-9 pr-3 py-2 text-sm rounded-lg border bg-[var(--surface)] text-[var(--text)] focus-ring',
            error ? 'border-red-400' : 'border-[var(--border)] hover:border-slate-400 dark:hover:border-slate-600',
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
})

export default DatePicker
