import clsx from 'clsx'
import Card from './Card'
import { TrendingUp, TrendingDown } from 'lucide-react'

function MiniSparkline({ data = [], color = 'stroke-primary-500' }) {
  if (!data || data.length < 2) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const w = 72
  const h = 24
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 4) - 2}`)
    .join(' ')

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" className="shrink-0">
      <polyline points={points} fill="none" className={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function StatCard({
  label,
  value,
  delta,
  deltaPositive = true,
  icon: Icon,
  iconColor = 'text-primary-600 dark:text-primary-400',
  iconBg = 'bg-primary-50 dark:bg-primary-950/50',
  sparkline,
  className,
}) {
  return (
    <Card className={clsx('p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-medium text-[var(--muted)] truncate">{label}</p>
          <p className="text-2xl font-bold text-[var(--text)] tabular-nums tracking-tight">{value}</p>
        </div>
        {Icon && (
          <div className={clsx('p-2.5 rounded-xl shrink-0', iconBg)}>
            <Icon size={18} className={iconColor} aria-hidden="true" />
          </div>
        )}
      </div>
      {(delta || sparkline) && (
        <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-[var(--border)]/60">
          {delta ? (
            <span
              className={clsx(
                'inline-flex items-center gap-1 text-xs font-medium tabular-nums',
                deltaPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
              )}
            >
              {deltaPositive ? <TrendingUp size={13} aria-hidden="true" /> : <TrendingDown size={13} aria-hidden="true" />}
              {delta}
            </span>
          ) : (
            <span />
          )}
          {sparkline && <MiniSparkline data={sparkline} />}
        </div>
      )}
    </Card>
  )
}
