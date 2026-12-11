import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, BOOKING_STATUSES } from '@/constants'
import Badge from './Badge'
import { formatDateTime } from '@/utils'
import { Check } from 'lucide-react'
import clsx from 'clsx'

const STATUS_ORDER = Object.values(BOOKING_STATUSES).filter((s) => s !== BOOKING_STATUSES.CANCELLED)

export default function StatusTimeline({ currentStatus, events = [] }) {
  const isCancelled = currentStatus === BOOKING_STATUSES.CANCELLED
  const currentIdx = STATUS_ORDER.indexOf(currentStatus)

  return (
    <ol className="relative border-l-2 border-[var(--border)] ml-3 space-y-6">
      {STATUS_ORDER.map((status, i) => {
        const event = [...events].reverse().find((e) => e.status === status)
        const done = !isCancelled && i < currentIdx
        const active = !isCancelled && i === currentIdx
        const reached = done || active

        return (
          <li key={status} className="ml-6 relative">
            <span
              className={clsx(
                'absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-[var(--surface)] text-xs font-bold transition-colors',
                done && 'bg-emerald-600 text-white',
                active && 'bg-primary-600 text-white',
                !reached && 'bg-[var(--surface-muted)] text-[var(--muted)] border border-[var(--border)]'
              )}
            >
              {active && (
                <span className="absolute inset-0 rounded-full bg-primary-500 animate-ping opacity-30" aria-hidden="true" />
              )}
              {done ? <Check size={12} aria-hidden="true" /> : i + 1}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                label={BOOKING_STATUS_LABELS[status]}
                color={reached ? BOOKING_STATUS_COLORS[status] : 'gray'}
              />
              {event?.actor && (
                <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--muted)]">
                  {event.actor}
                </span>
              )}
              {event?.timestamp && (
                <span className="text-xs text-[var(--muted)] tabular-nums">{formatDateTime(event.timestamp)}</span>
              )}
            </div>
            {event?.note && <p className="text-xs text-[var(--muted)] mt-1">{event.note}</p>}
          </li>
        )
      })}
      {isCancelled && (
        <li className="ml-6 relative">
          <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-[var(--surface)] bg-red-600 text-white text-xs font-bold">
            !
          </span>
          <Badge label={BOOKING_STATUS_LABELS[BOOKING_STATUSES.CANCELLED]} color="red" />
        </li>
      )}
    </ol>
  )
}
