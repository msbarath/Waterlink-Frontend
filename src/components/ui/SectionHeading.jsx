import clsx from 'clsx'

export default function SectionHeading({ eyebrow, title, subtitle, align = 'left', className }) {
  return (
    <div className={clsx(align === 'center' && 'text-center mx-auto max-w-2xl', className)}>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400 mb-1.5">
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">{title}</h2>
      {subtitle && <p className="text-sm sm:text-base text-[var(--muted)] mt-2">{subtitle}</p>}
    </div>
  )
}
