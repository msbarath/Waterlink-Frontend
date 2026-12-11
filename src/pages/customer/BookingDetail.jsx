import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CheckCircle2, Star, Printer, UserCheck } from 'lucide-react'
import { useAsync, useDocumentTitle } from '@/hooks'
import { bookingService, reviewService } from '@/services'
import { providerService } from '@/services/categoryService'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import StatusTimeline from '@/components/ui/StatusTimeline'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, BOOKING_STATUSES, ROUTES } from '@/constants'
import { formatCurrency, formatDate } from '@/utils'

export default function BookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()
  const [confirming, setConfirming] = useState(false)

  const { data: booking, loading, error, refetch } = useAsync(() => bookingService.getById(id), [id])
  const { data: provider } = useAsync(
    () => (booking ? providerService.getById(booking.providerId) : Promise.resolve(null)),
    [booking?.providerId]
  )
  const { data: myReviews = [] } = useAsync(() => reviewService.getByCustomer(user.id), [user.id])

  useDocumentTitle(booking ? `${booking.subService} — Booking` : 'Booking Details')

  const hasReview = (myReviews || []).some((r) => r.bookingId === id)
  const canConfirm =
    booking?.status === BOOKING_STATUSES.SERVICE_COMPLETED ||
    booking?.status === BOOKING_STATUSES.CUSTOMER_CONFIRMATION_PENDING
  const canReview = booking?.status === BOOKING_STATUSES.CLOSED && !hasReview

  const handleConfirmCompletion = async () => {
    setConfirming(true)
    try {
      await bookingService.confirmCompletion(id)
      toast('Service completion confirmed! You can now leave a review.', 'success')
      refetch()
    } catch (err) {
      toast(err?.message || 'Failed to confirm completion.', 'error')
    } finally {
      setConfirming(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }
  if (error) return <EmptyState variant="error" title="Could not load booking" description={error} onRetry={refetch} />
  if (!booking) return <EmptyState title="Booking not found" />

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Bookings', to: ROUTES.CUSTOMER_BOOKINGS }, { label: booking.id }]}
        title={booking.subService}
        description={`Booking #${booking.id}`}
        actions={
          <div className="flex items-center gap-2">
            <Badge label={BOOKING_STATUS_LABELS[booking.status]} color={BOOKING_STATUS_COLORS[booking.status]} />
            <Button variant="outline" size="sm" leftIcon={Printer} onClick={() => window.print()} className="no-print">
              Print
            </Button>
          </div>
        }
      />

      {canConfirm && (
        <Card className="p-4 border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm">
            <p className="font-semibold text-emerald-900 dark:text-emerald-200">Provider marked this job completed</p>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              Confirm completion to close the booking and unlock your review.
            </p>
          </div>
          <Button variant="teal" loading={confirming} leftIcon={CheckCircle2} onClick={handleConfirmCompletion}>
            Confirm Completion
          </Button>
        </Card>
      )}

      {canReview && (
        <Card className="p-4 border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm">
            <p className="font-semibold text-[var(--text)]">How was your experience with {provider?.name}?</p>
            <p className="text-xs text-[var(--muted)]">Share a rating to help other WaterLink customers.</p>
          </div>
          <Button leftIcon={Star} onClick={() => navigate(`${ROUTES.CUSTOMER_REVIEWS}?bookingId=${booking.id}`)}>
            Write a Review
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-5 space-y-4">
          <h2 className="font-semibold text-[var(--text)]">Booking Summary</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Service</span>
              <span className="font-medium text-[var(--text)]">{booking.subService}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Scheduled</span>
              <span className="font-medium text-[var(--text)]">{formatDate(booking.scheduledDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Amount</span>
              <span className="font-semibold text-[var(--text)] tabular-nums">{formatCurrency(booking.amount)}</span>
            </div>
            {provider && (
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Provider</span>
                <span className="font-medium text-[var(--text)]">{provider.name}</span>
              </div>
            )}
            {booking.assignedStaff && (
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Assigned Staff</span>
                <span className="inline-flex items-center gap-1 font-medium text-[var(--text)]">
                  <UserCheck size={14} className="text-teal-600" aria-hidden="true" />
                  {booking.assignedStaff}
                </span>
              </div>
            )}
            {booking.completionEvidence?.length > 0 && (
              <div className="pt-2 border-t border-[var(--border)]">
                <span className="text-xs font-medium text-[var(--muted)] block mb-1">Completion Evidence</span>
                <div className="flex flex-wrap gap-1.5">
                  {booking.completionEvidence.map((ev, i) => (
                    <Badge key={i} label={ev} color="green" dot={false} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-[var(--text)] mb-4">Service Progress</h2>
          <StatusTimeline currentStatus={booking.status} events={booking.events || []} />
        </Card>
      </div>
    </div>
  )
}
