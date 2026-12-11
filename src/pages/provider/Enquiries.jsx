import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { enquiryService } from '@/services'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import DatePicker from '@/components/ui/DatePicker'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from '@/constants'
import { formatCurrency, formatDate } from '@/utils'
import clsx from 'clsx'

export default function ProviderEnquiries() {
  useDocumentTitle('Enquiries Inbox')
  const { user } = useAuth()
  const toast = useToast()
  const pid = user.providerId || user.id

  const { data: enquiries = [], loading, error, refetch } = useAsync(() => enquiryService.getAll(pid), [pid])
  const [selectedId, setSelectedId] = useState(null)
  const [price, setPrice] = useState('1500')
  const [extraCharges, setExtraCharges] = useState('0')
  const [estimatedTime, setEstimatedTime] = useState('2 hours')
  const [availability, setAvailability] = useState(new Date().toISOString().slice(0, 10))
  const [terms, setTerms] = useState('Payment on completion. Standard equipment included.')
  const [submitting, setSubmitting] = useState(false)

  const selected = (enquiries || []).find((e) => e.id === selectedId) || enquiries?.[0] || null

  const handleSubmitQuote = async (e) => {
    e.preventDefault()
    if (!selected) return
    setSubmitting(true)
    try {
      await enquiryService.submitQuotation({
        requestId: selected.id,
        providerId: pid,
        price: Number(price) || 0,
        extraCharges: Number(extraCharges) || 0,
        estimatedTime,
        availability,
        terms,
      })
      toast('Quotation submitted to customer!', 'success')
      refetch()
    } catch (err) {
      toast(err?.message || 'Failed to submit quotation.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Enquiries Inbox"
        description="Review matching customer requests and send transparent quotations."
      />

      {loading ? (
        <SkeletonTable rows={5} />
      ) : error ? (
        <EmptyState variant="error" title="Could not load enquiries" description={error} onRetry={refetch} />
      ) : enquiries.length === 0 ? (
        <EmptyState title="No matching enquiries" description="New enquiries in your service categories will appear here." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Split List */}
          <Card className="lg:col-span-5 divide-y divide-[var(--border)] overflow-hidden">
            {enquiries.map((enq) => {
              const active = selected?.id === enq.id
              return (
                <button
                  key={enq.id}
                  type="button"
                  onClick={() => setSelectedId(enq.id)}
                  className={clsx(
                    'w-full text-left p-4 transition-colors hover:bg-[var(--surface-muted)]/60',
                    active && 'bg-primary-50/70 dark:bg-primary-950/30 border-l-4 border-primary-600'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--text)]">{enq.subService}</span>
                    <Badge label={BOOKING_STATUS_LABELS[enq.status]} color={BOOKING_STATUS_COLORS[enq.status]} />
                  </div>
                  <p className="text-xs text-[var(--muted)] mt-1 truncate">{enq.address}</p>
                  <div className="flex items-center justify-between text-[11px] text-[var(--muted)] mt-2">
                    <span>{formatDate(enq.createdAt)}</span>
                    {enq.myQuotation && <Badge label="Quoted" color="green" dot={false} />}
                  </div>
                </button>
              )
            })}
          </Card>

          {/* Right Detail + Quote Form + Live Preview */}
          {selected && (
            <div className="lg:col-span-7 space-y-4">
              <Card className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-[var(--text)]">{selected.subService}</h2>
                  <span className="text-xs text-[var(--muted)]">#{selected.id}</span>
                </div>
                <p className="text-sm text-[var(--muted)]">{selected.address}</p>
                <div className="grid grid-cols-2 gap-2 text-xs bg-[var(--surface-muted)]/60 p-3 rounded-xl">
                  {Object.entries(selected.details || {}).map(([k, v]) => (
                    <div key={k}>
                      <span className="text-[var(--muted)] capitalize">{k}: </span>
                      <strong className="text-[var(--text)]">{String(v)}</strong>
                    </div>
                  ))}
                </div>
              </Card>

              {selected.myQuotation ? (
                <Card className="p-5 space-y-2 border-emerald-200 dark:border-emerald-800">
                  <Badge label="Quotation Submitted" color="green" />
                  <p className="text-sm font-semibold text-[var(--text)] tabular-nums">
                    {formatCurrency(selected.myQuotation.price + (selected.myQuotation.extraCharges || 0))}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{selected.myQuotation.terms}</p>
                </Card>
              ) : (
                <Card className="p-5 space-y-4">
                  <h3 className="font-semibold text-[var(--text)]">Submit Quotation</h3>
                  <form onSubmit={handleSubmitQuote} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input label="Base Price (₹)" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                      <Input label="Extra Charges (₹)" type="number" value={extraCharges} onChange={(e) => setExtraCharges(e.target.value)} />
                      <Input label="Estimated Time" value={estimatedTime} onChange={(e) => setEstimatedTime(e.target.value)} />
                      <DatePicker label="Available Date" value={availability} onChange={(e) => setAvailability(e.target.value)} />
                    </div>
                    <Textarea label="Terms & Inclusions" rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} />

                    {/* Live Customer-Facing Preview */}
                    <div className="p-3.5 rounded-xl bg-[var(--surface-muted)]/70 border border-[var(--border)] space-y-1 text-xs">
                      <span className="font-semibold uppercase tracking-wider text-[10px] text-[var(--muted)]">
                        Customer Preview
                      </span>
                      <div className="flex justify-between text-sm font-bold text-[var(--text)] tabular-nums">
                        <span>Total Quote</span>
                        <span>{formatCurrency((Number(price) || 0) + (Number(extraCharges) || 0))}</span>
                      </div>
                      <p className="text-[var(--muted)]">ETA: {estimatedTime} &bull; Available {formatDate(availability)}</p>
                    </div>

                    <Button type="submit" loading={submitting}>
                      Send Quotation
                    </Button>
                  </form>
                </Card>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
