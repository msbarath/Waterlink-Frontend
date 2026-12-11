import { Star } from 'lucide-react'
import clsx from 'clsx'

export default function Rating({ value = 0, max = 5, size = 14, interactive = false, onChange, showValue = false }) {
  return (
    <div className="inline-flex items-center gap-1" role={interactive ? 'radiogroup' : undefined} aria-label={interactive ? 'Rating' : `${value} out of ${max} stars`}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, i) => {
          const filled = i < Math.round(value)
          return (
            <button
              key={i}
              type="button"
              disabled={!interactive}
              onClick={interactive ? () => onChange?.(i + 1) : undefined}
              className={clsx(
                'rounded focus-ring',
                interactive ? 'cursor-pointer hover:scale-110 transition-transform p-0.5' : 'cursor-default pointer-events-none'
              )}
              aria-label={interactive ? `Rate ${i + 1} out of ${max}` : undefined}
              aria-pressed={interactive ? i + 1 === value : undefined}
            >
              <Star
                size={size}
                className={
                  filled
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-300 fill-slate-100 dark:text-slate-600 dark:fill-slate-800'
                }
                aria-hidden="true"
              />
            </button>
          )
        })}
      </div>
      {showValue && <span className="text-xs font-medium text-[var(--text)] tabular-nums">{Number(value).toFixed(1)}</span>}
    </div>
  )
}
