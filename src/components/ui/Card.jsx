import clsx from 'clsx'

export default function Card({ className, hoverable = false, children, ...props }) {
  return (
    <div
      className={clsx(
        'bg-[var(--surface)] text-[var(--text)] rounded-xl border border-[var(--border)] shadow-sm',
        hoverable && 'transition-all duration-200 hover:shadow-md hover:border-primary-300 dark:hover:border-primary-700',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
