import { formatDistanceToNow } from 'date-fns'
import { STORAGE_KEYS } from '@/constants'

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(amount) || 0)

export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return String(dateStr)
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(d)
}

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return String(dateStr)
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export const formatRelativeTime = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return formatDistanceToNow(d, { addSuffix: true })
}

export const slugify = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')

/**
 * Simulates realistic network latency (200-600ms by default) and optional dev failure.
 * Set localStorage.setItem('wl_sim_fail', '0.2') in dev to test error states.
 */
export const delay = (minMs = 200, maxMs = 600) => {
  const ms =
    typeof maxMs === 'number' && maxMs > minMs
      ? Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs
      : minMs
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (import.meta.env.DEV) {
        try {
          const failRate = parseFloat(localStorage.getItem(STORAGE_KEYS.SIMULATE_FAILURE) || '0')
          if (failRate > 0 && Math.random() < failRate) {
            reject(new Error('Simulated network error. Please retry.'))
            return
          }
        } catch {
          // ignore storage access issues
        }
      }
      resolve()
    }, ms)
  })
}

export const paginate = (arr, page, perPage) => ({
  data: arr.slice((page - 1) * perPage, page * perPage),
  total: arr.length,
  pages: Math.max(1, Math.ceil(arr.length / perPage)),
})

export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'WL'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

const AVATAR_PALETTE = [
  'bg-primary-600 text-white',
  'bg-teal-600 text-white',
  'bg-indigo-600 text-white',
  'bg-sky-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-600 text-white',
  'bg-cyan-700 text-white',
]

export const getAvatarColor = (seed = '') => {
  let hash = 0
  const str = String(seed)
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
}
