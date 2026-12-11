import { SlidersHorizontal, RotateCcw } from 'lucide-react'
import Button from './Button'
import Card from './Card'

export default function FilterPanel({ title = 'Filters', onReset, children }) {
  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
          <SlidersHorizontal size={15} className="text-primary-600 dark:text-primary-400" aria-hidden="true" />
          {title}
        </span>
        {onReset && (
          <Button variant="ghost" size="sm" onClick={onReset} leftIcon={RotateCcw}>
            Reset
          </Button>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </Card>
  )
}
