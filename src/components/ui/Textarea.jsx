import clsx from 'clsx'
import { forwardRef, useId, useState } from 'react'

const Textarea = forwardRef(function Textarea(
  { label, error, hint, showCount = false, maxLength, className, id, rows = 3, value, onChange, ...props },
  ref
) {
  const generatedId = useId()
  const inputId = id || generatedId
  const [internalLen, setInternalLen] = useState(0)
  const charCount = value !== undefined ? String(value).length : internalLen

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-[var(--text)]">
            {label}
          </label>
        )}
        {showCount && maxLength && (
          <span className="text-xs text-[var(--muted)] tabular-nums">
            {charCount}/{maxLength}
          </span>
        )}
      </div>
      <textarea
        id={inputId}
        ref={ref}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(e) => {
          setInternalLen(e.target.value.length)
          onChange?.(e)
        }}
        aria-invalid={error ? 'true' : undefined}
        className={clsx(
          'w-full rounded-lg border px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors focus-ring resize-y',
          error
            ? 'border-red-400 bg-red-50/50 dark:bg-red-950/30 dark:border-red-700'
            : 'border-[var(--border)] bg-[var(--surface)] hover:border-slate-400 dark:hover:border-slate-600',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-[var(--muted)]">{hint}</p>}
    </div>
  )
})

export default Textarea
