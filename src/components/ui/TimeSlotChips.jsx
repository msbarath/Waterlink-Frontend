import clsx from 'clsx'

const DEFAULT_SLOTS = [
  '07:00 - 09:00 AM',
  '09:00 - 12:00 PM',
  '12:00 - 03:00 PM',
  '03:00 - 06:00 PM',
  '06:00 - 08:00 PM',
]

export default function TimeSlotChips({ label = 'Preferred Time Slot', slots = DEFAULT_SLOTS, value, onChange }) {
  return (
    <div className="space-y-2">
      {label && <span className="block text-sm font-medium text-[var(--text)]">{label}</span>}
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {slots.map((slot) => {
          const active = value === slot
          return (
            <button
              key={slot}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange?.(slot)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors focus-ring',
                active
                  ? 'bg-primary-600 text-white border-primary-600 dark:bg-primary-500 dark:border-primary-500'
                  : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-primary-400'
              )}
            >
              {slot}
            </button>
          )
        })}
      </div>
    </div>
  )
}
