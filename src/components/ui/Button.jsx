import clsx from 'clsx'

const variants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 shadow-xs focus-ring',
  secondary: 'bg-[var(--surface)] text-primary-600 dark:text-primary-400 border border-primary-600/40 dark:border-primary-400/40 hover:bg-primary-50 dark:hover:bg-primary-950/40 focus-ring',
  teal: 'bg-teal-600 text-white hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 shadow-xs focus-ring',
  ghost: 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] focus-ring',
  danger: 'bg-red-600 text-white hover:bg-red-700 shadow-xs focus-ring',
  outline: 'bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--surface-muted)] shadow-xs focus-ring',
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-2.5 text-base',
}

const iconOnlySizes = {
  sm: 'p-1.5',
  md: 'p-2',
  lg: 'p-2.5',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  loading,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  iconOnly = false,
  fullWidth = false,
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variants[variant] || variants.primary,
        iconOnly ? iconOnlySizes[size] || iconOnlySizes.md : sizes[size] || sizes.md,
        fullWidth && 'w-full',
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon size={size === 'sm' ? 14 : 16} className="shrink-0" aria-hidden="true" />
      )}
      {children}
      {!loading && RightIcon && <RightIcon size={size === 'sm' ? 14 : 16} className="shrink-0" aria-hidden="true" />}
    </button>
  )
}
