import clsx from 'clsx'

export default function Tabs({ tabs, active, onChange }) {
  const handleKeyDown = (e, index) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      onChange(tabs[(index + 1) % tabs.length].value)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      onChange(tabs[(index - 1 + tabs.length) % tabs.length].value)
    }
  }

  return (
    <div className="border-b border-[var(--border)] overflow-x-auto">
      <div className="-mb-px flex gap-1" role="tablist" aria-label="Tabs">
        {tabs.map((tab, i) => {
          const isActive = active === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.value)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              className={clsx(
                'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap focus-ring flex items-center gap-2',
                isActive
                  ? 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400'
                  : 'border-transparent text-[var(--muted)] hover:text-[var(--text)] hover:border-slate-300 dark:hover:border-slate-700'
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-[var(--surface-muted)] text-[var(--muted)] tabular-nums">
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
