import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Star, Plus } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { reviewService, bookingService } from '@/services'
import Card from '@/components/ui/Card'
import Rating from '@/components/ui/Rating'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import Textarea from '@/components/ui/Textarea'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { ChoiceGroup } from './_reviewTags'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { BOOKING_STATUSES } from '@/constants'
import { formatDate } from '@/utils'

export default function Reviews() {
  useDocumentTitle('My Reviews')
  const { user } = useAuth()
  const toast = useToast()
  const [searchParams] = useSearchParams()

  const { data: reviews = [], loading, error, refetch } = useAsync(
    () => reviewService.getByCustomer(user.id),
    [user.id]
  )
  const { data: bookings = [] } = useAsync(() => bookingService.getAll(user.id), [user.id])

  const [reviewBooking, setReviewBooking] = useState(null)
  const [rating, setRating] = useState(5)
  const [tags, setTags] = useState([])
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const eligibleBookings = (bookings || []).filter(
    (b) =>
      (b.status === BOOKING_STATUSES.CLOSED || b.status === BOOKING_STATUSES.SERVICE_COMPLETED) &&
      !(reviews || []).some((r) => r.bookingId === b.id)
  )

  useEffect(() => {
    const prefillId = searchParams.get('bookingId')
    if (prefillId && eligibleBookings.length > 0) {
      const found = eligibleBookings.find((b) => b.id === prefillId)
      if (found) setReviewBooking(found)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, bookings?.length])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!reviewBooking) return
    if (comment.trim().length < 5) {
      toast('Please add a brief comment (min 5 characters).', 'warning')
      return
    }
    setSubmitting(true)
    try {
      await reviewService.create({
        bookingId: reviewBooking.id,
        customerId: user.id,
        providerId: reviewBooking.providerId,
        rating,
        tags,
        comment: comment.trim(),
      })
      toast('Review submitted! Provider rating updated.', 'success')
      setReviewBooking(null)
      setRating(5)
      setTags([])
      setComment('')
      refetch()
    } catch (err) {
      toast(err?.message || 'Failed to submit review.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Reviews"
        description="Rate completed bookings and manage your submitted feedback."
      />

      {eligibleBookings.length > 0 && (
        <Card className="p-5 space-y-3 border-primary-200 dark:border-primary-800">
          <h2 className="text-sm font-semibold text-[var(--text)]">Ready to Review ({eligibleBookings.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {eligibleBookings.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text)] truncate">{b.subService}</p>
                  <p className="text-xs text-[var(--muted)]">Booking #{b.id} &bull; {formatDate(b.scheduledDate)}</p>
                </div>
                <Button size="sm" leftIcon={Plus} onClick={() => setReviewBooking(b)}>
                  Write Review
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState variant="error" title="Could not load reviews" description={error} onRetry={refetch} />
      ) : !reviews?.length ? (
        <EmptyState icon={Star} title="No reviews yet" description="Reviews appear here after you complete a service booking." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {reviews.map((rv) => (
            <Card key={rv.id} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <Rating value={rv.rating} size={14} />
                <span className="text-xs text-[var(--muted)]">{formatDate(rv.createdAt)}</span>
              </div>
              <p className="text-sm text-[var(--text)]">{rv.comment}</p>
              {rv.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {rv.tags.map((t) => (
                    <Badge key={t} label={t} color="teal" dot={false} />
                  ))}
                </div>
              )}
              <p className="text-xs text-[var(--muted)]">Booking #{rv.bookingId}</p>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(reviewBooking)}
        onClose={() => setReviewBooking(null)}
        title={`Review: ${reviewBooking?.subService}`}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-[var(--text)]">Your Rating</span>
            <Rating value={rating} size={22} interactive onChange={setRating} />
          </div>

          <ChoiceGroup value={tags} onChange={setTags} />

          <Textarea
            label="Comment"
            rows={4}
            placeholder="Share what went well or could be improved..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setReviewBooking(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
