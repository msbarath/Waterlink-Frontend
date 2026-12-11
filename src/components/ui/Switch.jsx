import clsx from 'clsx'
import { useId } from 'react'

export default function Switch({ checked = false, onChange, label, description, disabled = false, id }) {
  const genId = useId()
  const switchId = id || genId

  return (
    <div className="flex items-center justify-between gap-3">
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label htmlFor={switchId} className="text-sm font-medium text-[var(--text)] cursor-pointer">
              {label}
            </label>
          )}
          {description && <p className="text-xs text-[var(--muted)]">{description}</p>}
        </div>
      )}
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={clsx(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-ring disabled:opacity-50',
          checked ? 'bg-primary-600 dark:bg-primary-500' : 'bg-slate-300 dark:bg-slate-700'
        )}
      >
        <span
          className={clsx(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </button>
    </div>
  )
}
