import clsx from 'clsx'
import { forwardRef, useId, useState, useRef, useEffect } from 'react'
import { ChevronDown, Check, Search } from 'lucide-react'

function ComboboxSelect({ label, error, options = [], placeholder = 'Select...', value, onChange, className, id }) {
  const generatedId = useId()
  const selectId = id || generatedId
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef(null)

  const selected = options.find((o) => String(o.value) === String(value))
  const filtered = query
    ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))
    : options

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5 relative">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-[var(--text)]">
          {label}
        </label>
      )}
      <button
        id={selectId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={clsx(
          'w-full flex items-center justify-between rounded-lg border px-3 py-2 text-sm text-left transition-colors focus-ring bg-[var(--surface)]',
          error ? 'border-red-400' : 'border-[var(--border)] hover:border-slate-400 dark:hover:border-slate-600',
          className
        )}
      >
        <span className={selected ? 'text-[var(--text)]' : 'text-[var(--muted)]'}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={15} className="text-[var(--muted)] shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 z-40 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg overflow-hidden">
          <div className="p-2 border-b border-[var(--border)] flex items-center gap-2">
            <Search size={14} className="text-[var(--muted)] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              aria-label="Filter options"
              className="w-full text-sm bg-transparent text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
            />
          </div>
          <ul role="listbox" className="max-h-52 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-[var(--muted)]">No matches</li>
            ) : (
              filtered.map((opt) => {
                const isSelected = String(opt.value) === String(value)
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange?.({ target: { value: opt.value } })
                        setOpen(false)
                        setQuery('')
                      }}
                      className={clsx(
                        'w-full flex items-center justify-between px-3 py-2 text-sm text-left hover:bg-[var(--surface-muted)]',
                        isSelected && 'text-primary-600 dark:text-primary-400 font-medium'
                      )}
                    >
                      <span>{opt.label}</span>
                      {isSelected && <Check size={14} aria-hidden="true" />}
                    </button>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}

const Select = forwardRef(function Select(
  { label, error, options = [], placeholder, searchable = false, className, id, ...props },
  ref
) {
  const generatedId = useId()
  const selectId = id || generatedId

  if (searchable) {
    return (
      <ComboboxSelect
        label={label}
        error={error}
        options={options}
        placeholder={placeholder}
        className={className}
        id={selectId}
        value={props.value}
        onChange={props.onChange}
      />
    )
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-[var(--text)]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        ref={ref}
        aria-invalid={error ? 'true' : undefined}
        className={clsx(
          'w-full rounded-lg border px-3 py-2 text-sm text-[var(--text)] transition-colors focus-ring bg-[var(--surface)]',
          error
            ? 'border-red-400 bg-red-50/50 dark:bg-red-950/30 dark:border-red-700'
            : 'border-[var(--border)] hover:border-slate-400 dark:hover:border-slate-600',
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
})

export default Select
