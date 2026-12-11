import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Scale, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react'
import { useAsync, useDocumentTitle } from '@/hooks'
import { requestService, bookingService } from '@/services'
import { providerService } from '@/services/categoryService'
import { useToast } from '@/context/ToastContext'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Drawer from '@/components/ui/Drawer'
import Rating from '@/components/ui/Rating'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { RadioGroup } from '@/components/ui/ChoiceGroup'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, BOOKING_STATUSES, PAYMENT_METHODS, ROUTES } from '@/constants'
import { formatCurrency, formatDate } from '@/utils'

export default function RequestDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const { data: request, loading, error, refetch } = useAsync(() => requestService.getById(id), [id])
  const { data: quotations = [], loading: qLoading } = useAsync(() => requestService.getQuotations(id), [id])
  const { data: providers = [] } = useAsync(() => providerService.getAll(), [])

  useDocumentTitle(request ? `${request.subService} — Quotations` : 'Request Details')

  const [sortBy, setSortBy] = useState('price')
  const [compareIds, setCompareIds] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [selectedQuote, setSelectedQuote] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [confirming, setConfirming] = useState(false)
  const [paymentResult, setPaymentResult] = useState(null)

  const getProvider = (pid) => (providers || []).find((p) => p.id === pid)

  const sortedQuotes = useMemo(() => {
    const list = [...(quotations || [])]
    if (sortBy === 'rating') {
      list.sort((a, b) => (getProvider(b.providerId)?.rating || 0) - (getProvider(a.providerId)?.rating || 0))
    } else {
      list.sort((a, b) => a.price + (a.extraCharges || 0) - (b.price + (b.extraCharges || 0)))
    }
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotations, sortBy, providers])

  const lowestQuoteId = useMemo(() => {
    if (!quotations?.length) return null
    return quotations.reduce((best, q) =>
      q.price + (q.extraCharges || 0) < best.price + (best.extraCharges || 0) ? q : best
    ).id
  }, [quotations])

  const topRatedQuoteId = useMemo(() => {
    if (!quotations?.length || !providers?.length) return null
    return quotations.reduce((best, q) =>
      (getProvider(q.providerId)?.rating || 0) > (getProvider(best.providerId)?.rating || 0) ? q : best
    ).id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotations, providers])

  const alreadyBooked =
    request &&
    request.status !== BOOKING_STATUSES.REQUEST_RECEIVED &&
    request.status !== BOOKING_STATUSES.QUOTATION_SUBMITTED

  const toggleCompare = (qid) => {
    setCompareIds((prev) =>
      prev.includes(qid) ? prev.filter((x) => x !== qid) : prev.length < 3 ? [...prev, qid] : prev
    )
  }

  const handleConfirmBooking = async () => {
    if (!selectedQuote) return
    setConfirming(true)
    try {
      const bk = await bookingService.confirm(id, selectedQuote.id, paymentMethod)
      setPaymentResult({ success: true, bookingId: bk.id })
      toast('Booking & payment confirmed!', 'success')
    } catch (err) {
      setPaymentResult({ success: false, message: err?.message || 'Payment failed. Please retry.' })
      toast(err?.message || 'Failed to confirm booking.', 'error')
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
  if (error) return <EmptyState variant="error" title="Could not load request" description={error} onRetry={refetch} />
  if (!request) return <EmptyState title="Request not found" />

  const compareList = (quotations || []).filter((q) => compareIds.includes(q.id))

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Requests', to: ROUTES.CUSTOMER_REQUESTS }, { label: request.id }]}
        title={request.subService}
        description={`Request #${request.id} • Submitted ${formatDate(request.createdAt)}`}
        actions={
          <Badge label={BOOKING_STATUS_LABELS[request.status]} color={BOOKING_STATUS_COLORS[request.status]} />
        }
      />

      <Card className="p-5">
        <h2 className="font-semibold text-[var(--text)] mb-3">Request Specifications</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          {Object.entries(request.details || {}).map(([k, v]) => (
            <div key={k}>
              <span className="text-[var(--muted)] capitalize">{k.replace(/([A-Z])/g, ' $1')}: </span>
              <span className="font-medium text-[var(--text)]">{String(v)}</span>
            </div>
          ))}
          <div>
            <span className="text-[var(--muted)]">Address: </span>
            <span className="font-medium text-[var(--text)]">{request.address}</span>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold text-[var(--text)]">Quotations Received ({quotations.length})</h2>
        <div className="flex items-center gap-2">
          {compareIds.length >= 2 && (
            <Button size="sm" variant="teal" leftIcon={Scale} onClick={() => setCompareOpen(true)}>
              Compare ({compareIds.length})
            </Button>
          )}
          <select
            aria-label="Sort quotations"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] focus-ring"
          >
            <option value="price">Lowest Total Price</option>
            <option value="rating">Top Rated Provider</option>
          </select>
        </div>
      </div>

      {qLoading ? (
        <SkeletonCard />
      ) : sortedQuotes.length === 0 ? (
        <EmptyState title="No quotations yet" description="Verified providers are reviewing your request." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedQuotes.map((q) => {
            const prov = getProvider(q.providerId)
            const total = q.price + (q.extraCharges || 0)
            return (
              <Card key={q.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[var(--text)]">{prov?.name || `Provider #${q.providerId}`}</h3>
                      {prov && <Rating value={prov.rating} showValue size={13} />}
                    </div>
                    <div className="flex flex-wrap gap-1 justify-end">
                      {q.id === lowestQuoteId && <Badge label="Lowest Price" color="green" dot={false} />}
                      {q.id === topRatedQuoteId && <Badge label="Top Rated" color="blue" dot={false} />}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-[var(--surface-muted)]/60 p-3 rounded-xl">
                    <div>
                      <span className="text-[var(--muted)]">Base Price:</span>{' '}
                      <strong className="tabular-nums">{formatCurrency(q.price)}</strong>
                    </div>
                    <div>
                      <span className="text-[var(--muted)]">Extra:</span>{' '}
                      <strong className="tabular-nums">{formatCurrency(q.extraCharges || 0)}</strong>
                    </div>
                    <div>
                      <span className="text-[var(--muted)]">Available:</span>{' '}
                      <strong>{formatDate(q.availability)}</strong>
                    </div>
                    <div>
                      <span className="text-[var(--muted)]">Est. Time:</span>{' '}
                      <strong>{q.estimatedTime}</strong>
                    </div>
                  </div>

                  {q.terms && (
                    <details className="text-xs text-[var(--muted)]">
                      <summary className="cursor-pointer font-medium text-[var(--text)]">Terms &amp; conditions</summary>
                      <p className="mt-1">{q.terms}</p>
                    </details>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                  <label className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={compareIds.includes(q.id)}
                      onChange={() => toggleCompare(q.id)}
                      className="accent-primary-600"
                    />
                    Compare
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-[var(--text)] tabular-nums">{formatCurrency(total)}</span>
                    <Button
                      size="sm"
                      disabled={alreadyBooked}
                      onClick={() => {
                        setPaymentResult(null)
                        setSelectedQuote(q)
                      }}
                    >
                      {alreadyBooked ? 'Already Booked' : 'Select & Book'}
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Compare Drawer */}
      <Drawer open={compareOpen} onClose={() => setCompareOpen(false)} title="Compare Quotations">
        <div className="space-y-4">
          {compareList.map((q) => {
            const prov = getProvider(q.providerId)
            return (
              <Card key={q.id} className="p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-[var(--text)]">{prov?.name}</strong>
                  <strong className="text-sm text-primary-600 tabular-nums">
                    {formatCurrency(q.price + (q.extraCharges || 0))}
                  </strong>
                </div>
                <p className="text-[var(--muted)]">Est. Time: {q.estimatedTime} &bull; Available: {formatDate(q.availability)}</p>
                <p className="text-[var(--muted)]">{q.terms}</p>
              </Card>
            )
          })}
        </div>
      </Drawer>

      {/* Mock Payment & Confirmation Modal */}
      <Modal
        open={Boolean(selectedQuote)}
        onClose={() => setSelectedQuote(null)}
        title="Confirm Booking & Payment"
        size="md"
      >
        {paymentResult?.success ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 size={28} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--text)]">Booking Confirmed!</h3>
              <p className="text-sm text-[var(--muted)] mt-1">
                Booking #{paymentResult.bookingId} has been created and the provider has been notified.
              </p>
            </div>
            <Button onClick={() => navigate(`/bookings/${paymentResult.bookingId}`)}>
              Track Booking
            </Button>
          </div>
        ) : (
          selectedQuote && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[var(--surface-muted)]/70 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[var(--muted)]">Total Payable</p>
                  <p className="text-xl font-bold text-[var(--text)] tabular-nums">
                    {formatCurrency(selectedQuote.price + (selectedQuote.extraCharges || 0))}
                  </p>
                </div>
                <ShieldCheck size={22} className="text-teal-600 dark:text-teal-400" aria-hidden="true" />
              </div>

              <RadioGroup
                label="Select Payment Method"
                columns={1}
                value={paymentMethod}
                onChange={setPaymentMethod}
                options={PAYMENT_METHODS.map((m) => ({
                  value: m.id,
                  label: m.label,
                  description: m.description,
                }))}
              />

              {paymentResult?.success === false && (
                <p className="text-xs text-red-600 dark:text-red-400">{paymentResult.message}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setSelectedQuote(null)}>
                  Cancel
                </Button>
                <Button leftIcon={CreditCard} loading={confirming} onClick={handleConfirmBooking}>
                  {paymentMethod === 'pay_after_service' ? 'Confirm Booking' : 'Pay & Confirm'}
                </Button>
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  )
}
