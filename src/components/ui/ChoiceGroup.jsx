import clsx from 'clsx'

export function RadioGroup({ label, options = [], value, onChange, columns = 2 }) {
  return (
    <div className="space-y-2">
      {label && <span className="block text-sm font-medium text-[var(--text)]">{label}</span>}
      <div
        role="radiogroup"
        aria-label={label}
        className={clsx('grid gap-2.5', columns === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')}
      >
        {options.map((opt) => {
          const active = value === opt.value
          return (
            <label
              key={opt.value}
              className={clsx(
                'flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors',
                active
                  ? 'border-primary-600 bg-primary-50/60 dark:bg-primary-950/30 dark:border-primary-400'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:border-slate-400 dark:hover:border-slate-600'
              )}
            >
              <input
                type="radio"
                checked={active}
                onChange={() => onChange?.(opt.value)}
                className="mt-0.5 accent-primary-600"
              />
              <div className="min-w-0">
                <span className="block text-sm font-medium text-[var(--text)]">{opt.label}</span>
                {opt.description && <span className="block text-xs text-[var(--muted)] mt-0.5">{opt.description}</span>}
              </div>
            </label>
          )
        })}
      </div>
    </div>
  )
}

export function CheckboxGroup({ label, options = [], value = [], onChange }) {
  const toggle = (val) => {
    if (value.includes(val)) onChange?.(value.filter((v) => v !== val))
    else onChange?.([...value, val])
  }

  return (
    <div className="space-y-2">
      {label && <span className="block text-sm font-medium text-[var(--text)]">{label}</span>}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const checked = value.includes(opt.value)
          return (
            <label
              key={opt.value}
              className={clsx(
                'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors',
                checked
                  ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300 dark:border-primary-500'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-slate-400'
              )}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(opt.value)}
                className="accent-primary-600"
              />
              <span>{opt.label}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}
