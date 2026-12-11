import clsx from 'clsx'

export default function ProgressBar({ value = 0, max = 100, label, showValue = true, color = 'primary', className }) {
  const pct = Math.min(100, Math.max(0, Math.round((value / max) * 100)))
  const barColor =
    color === 'teal'
      ? 'bg-teal-600 dark:bg-teal-500'
      : color === 'green'
      ? 'bg-emerald-600 dark:bg-emerald-500'
      : color === 'amber'
      ? 'bg-amber-500'
      : 'bg-primary-600 dark:bg-primary-500'

  return (
    <div className={clsx('space-y-1.5', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-xs">
          {label && <span className="font-medium text-[var(--text)]">{label}</span>}
          {showValue && <span className="text-[var(--muted)] tabular-nums">{pct}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden"
      >
        <div
          className={clsx('h-full rounded-full transition-all duration-300', barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
