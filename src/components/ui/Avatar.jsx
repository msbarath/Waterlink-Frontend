import clsx from 'clsx'
import { getInitials, getAvatarColor } from '@/utils'

const SIZES = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
}

export default function Avatar({ name = '', src, size = 'md', className }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={clsx('rounded-full object-cover shrink-0 border border-[var(--border)]', SIZES[size], className)}
      />
    )
  }

  return (
    <div
      aria-label={name}
      className={clsx(
        'rounded-full flex items-center justify-center font-semibold shrink-0 select-none',
        getAvatarColor(name),
        SIZES[size] || SIZES.md,
        className
      )}
    >
      {getInitials(name)}
    </div>
  )
}
