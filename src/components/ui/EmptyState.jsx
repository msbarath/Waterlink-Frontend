import { AlertTriangle, RotateCcw } from 'lucide-react'
import Button from './Button'
import { WaterEmptyIllustration } from './BrandMark'

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  variant = 'empty',
  onRetry,
}) {
  const isError = variant === 'error'
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {isError ? (
        <div className="p-3.5 bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 rounded-2xl mb-4">
          <AlertTriangle size={28} aria-hidden="true" />
        </div>
      ) : Icon ? (
        <div className="p-3.5 bg-[var(--surface-muted)] text-[var(--muted)] rounded-2xl mb-4">
          <Icon size={28} aria-hidden="true" />
        </div>
      ) : (
        <div className="mb-3">
          <WaterEmptyIllustration className="w-20 h-20" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[var(--text)] mb-1">{title}</h3>
      {description && <p className="text-sm text-[var(--muted)] max-w-sm mb-4">{description}</p>}
      {onRetry && (
        <Button onClick={onRetry} size="sm" variant="outline" leftIcon={RotateCcw}>
          Try Again
        </Button>
      )}
      {!onRetry && action && (
        <Button onClick={action} size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
