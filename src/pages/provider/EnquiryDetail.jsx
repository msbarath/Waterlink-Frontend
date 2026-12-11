import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { requestService, enquiryService } from '@/services'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, ROUTES } from '@/constants'
import { formatDate } from '@/utils'

const schema = z.object({
  price: z.coerce.number().min(1, 'Price required'),
  estimatedTime: z.string().min(1, 'Estimated time required'),
  availability: z.string().min(1, 'Availability date required'),
  extraCharges: z.coerce.number().min(0).default(0),
  terms: z.string().min(5, 'Terms required'),
})

export default function EnquiryDetail() {
  useDocumentTitle('Submit Quotation')
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const pid = user.providerId || user.id
  const { data: request, loading, error, refetch } = useAsync(() => requestService.getById(id), [id])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { extraCharges: 0 },
  })

  const onSubmit = async (data) => {
    await enquiryService.submitQuotation({ ...data, requestId: id, providerId: pid })
    toast('Quotation submitted successfully!', 'success')
    navigate(ROUTES.PROVIDER_ENQUIRIES)
  }

  if (loading) return <SkeletonCard />
  if (error) return <EmptyState variant="error" title="Could not load enquiry" description={error} onRetry={refetch} />
  if (!request) return <EmptyState title="Enquiry not found" />

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Enquiries', to: ROUTES.PROVIDER_ENQUIRIES }, { label: request.id }]}
        title="Submit Quotation"
        description={`Enquiry #${request.id} • ${formatDate(request.createdAt)}`}
        actions={<Badge label={BOOKING_STATUS_LABELS[request.status]} color={BOOKING_STATUS_COLORS[request.status]} />}
      />

      <Card className="p-5">
        <h2 className="font-semibold text-[var(--text)] mb-3">Customer Requirements</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-[var(--muted)]">Service: </span>
            <span className="font-medium text-[var(--text)]">{request.subService}</span>
          </div>
          <div>
            <span className="text-[var(--muted)]">Location: </span>
            <span className="font-medium text-[var(--text)]">{request.address}</span>
          </div>
          {Object.entries(request.details || {}).map(([k, v]) => (
            <div key={k}>
              <span className="text-[var(--muted)] capitalize">{k.replace(/([A-Z])/g, ' $1')}: </span>
              <span className="font-medium text-[var(--text)]">{String(v)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold text-[var(--text)] mb-4">Your Quotation</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Price (INR)" type="number" placeholder="e.g. 2500" error={errors.price?.message} {...register('price')} />
            <Input label="Extra Charges (INR)" type="number" placeholder="0" error={errors.extraCharges?.message} {...register('extraCharges')} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Estimated Time" placeholder="e.g. 2 hours" error={errors.estimatedTime?.message} {...register('estimatedTime')} />
            <Input label="Available From" type="date" min={new Date().toISOString().split('T')[0]} error={errors.availability?.message} {...register('availability')} />
          </div>
          <Textarea label="Terms & Conditions" placeholder="Payment terms, inclusions, exclusions..." rows={3} error={errors.terms?.message} {...register('terms')} />
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate(ROUTES.PROVIDER_ENQUIRIES)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Submit Quotation
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
