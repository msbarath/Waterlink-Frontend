import clsx from 'clsx'
import { forwardRef, useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    showCount = false,
    maxLength,
    type = 'text',
    className,
    id,
    value,
    onChange,
    ...props
  },
  ref
) {
  const generatedId = useId()
  const inputId = id || generatedId
  const [showPassword, setShowPassword] = useState(false)
  const [internalLen, setInternalLen] = useState(0)

  const isPassword = type === 'password'
  const resolvedType = isPassword && showPassword ? 'text' : type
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
      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
            aria-hidden="true"
          />
        )}
        <input
          id={inputId}
          ref={ref}
          type={resolvedType}
          maxLength={maxLength}
          value={value}
          onChange={(e) => {
            setInternalLen(e.target.value.length)
            onChange?.(e)
          }}
          aria-invalid={error ? 'true' : undefined}
          className={clsx(
            'w-full rounded-lg border py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors focus-ring',
            LeftIcon ? 'pl-9' : 'px-3',
            RightIcon || isPassword ? 'pr-9' : 'pr-3',
            error
              ? 'border-red-400 bg-red-50/50 dark:bg-red-950/30 dark:border-red-700'
              : 'border-[var(--border)] bg-[var(--surface)] hover:border-slate-400 dark:hover:border-slate-600',
            className
          )}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--text)] rounded focus-ring"
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        ) : (
          RightIcon && (
            <RightIcon
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
              aria-hidden="true"
            />
          )
        )}
      </div>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-[var(--muted)]">{hint}</p>}
    </div>
  )
})

export default Input
