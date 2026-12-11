import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { notificationService } from '@/services'
import { formatRelativeTime } from '@/utils'
import PageHeader from '@/components/ui/PageHeader'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import { SkeletonTable } from '@/components/ui/Skeleton'
import clsx from 'clsx'

export default function Notifications() {
  useDocumentTitle('Notifications')
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: notifications = [], loading, error, refetch } = useAsync(
    () => notificationService.getByUser(user?.id),
    [user?.id],
    { enabled: Boolean(user?.id) }
  )

  const handleMarkAll = async () => {
    await notificationService.markAllRead(user.id)
    refetch()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Stay updated on quotations, bookings, and account activity."
        actions={
          notifications.some((n) => !n.read) && (
            <Button variant="outline" size="sm" leftIcon={CheckCheck} onClick={handleMarkAll}>
              Mark all read
            </Button>
          )
        }
      />

      {loading ? (
        <SkeletonTable rows={4} />
      ) : error ? (
        <EmptyState variant="error" title="Could not load notifications" description={error} onRetry={refetch} />
      ) : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" description="No notifications at the moment." />
      ) : (
        <Card className="divide-y divide-[var(--border)] overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={clsx(
                'p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors',
                !n.read && 'bg-primary-50/40 dark:bg-primary-950/20'
              )}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--text)]">{n.title}</span>
                  {!n.read && <Badge label="Unread" color="blue" />}
                </div>
                <p className="text-sm text-[var(--muted)]">{n.message}</p>
                <p className="text-xs text-[var(--muted)]">{formatRelativeTime(n.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      if (!n.read) await notificationService.markRead(n.id)
                      navigate(n.link)
                    }}
                  >
                    Open
                  </Button>
                )}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
