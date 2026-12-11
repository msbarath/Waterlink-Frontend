import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle, AlertCircle, Clock } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { providerService } from '@/services/categoryService'
import { useToast } from '@/context/ToastContext'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import TagInput from '@/components/ui/TagInput'
import Switch from '@/components/ui/Switch'
import PageHeader from '@/components/ui/PageHeader'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { VERIFICATION_STATUS_COLORS, VERIFICATION_STATUS_LABELS } from '@/constants'

const schema = z.object({
  name: z.string().min(2, 'Business name required'),
  phone: z.string().min(10, 'Valid phone required'),
  description: z.string().min(10, 'Description required'),
  city: z.string().min(2, 'City required'),
})

const DOC_ICON = {
  verified: <CheckCircle size={14} className="text-emerald-500" aria-hidden="true" />,
  pending: <Clock size={14} className="text-amber-500" aria-hidden="true" />,
  rejected: <AlertCircle size={14} className="text-red-500" aria-hidden="true" />,
}

export default function ProviderProfilePage() {
  useDocumentTitle('Business Profile')
  const { user } = useAuth()
  const toast = useToast()
  const pid = user.providerId || user.id

  const { data: provider, loading, refetch } = useAsync(() => providerService.getById(pid), [pid])
  const [serviceAreas, setServiceAreas] = useState([])
  const [availableWeekends, setAvailableWeekends] = useState(true)

  useEffect(() => {
    if (provider?.serviceAreas) setServiceAreas(provider.serviceAreas)
  }, [provider])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    values: provider
      ? { name: provider.name, phone: provider.phone, description: provider.description, city: provider.city }
      : undefined,
  })

  const onSubmit = async (data) => {
    await providerService.update(pid, { ...data, serviceAreas, availableWeekends })
    toast('Business profile updated.', 'success')
    refetch()
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  const docs = provider?.documents || [
    { name: 'GST Certificate', status: 'pending' },
    { name: 'Trade License', status: 'pending' },
    { name: 'Insurance', status: 'pending' },
  ]

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Business Profile"
        description="Manage your service areas, availability, and compliance documents."
        actions={
          provider && (
            <Badge
              label={VERIFICATION_STATUS_LABELS[provider.verificationStatus]}
              color={VERIFICATION_STATUS_COLORS[provider.verificationStatus]}
            />
          )
        }
      />

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--text)] mb-4">Business Information</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Business Name" error={errors.name?.message} {...register('name')} />
            <Input label="Phone" type="tel" error={errors.phone?.message} {...register('phone')} />
          </div>
          <Input label="Primary City" error={errors.city?.message} {...register('city')} />
          <Textarea label="Business Description" rows={3} error={errors.description?.message} {...register('description')} />

          <TagInput label="Service Areas / Localities" tags={serviceAreas} onChange={setServiceAreas} />

          <Switch
            label="Weekend Availability"
            description="Accept emergency and scheduled requests on Saturdays & Sundays"
            checked={availableWeekends}
            onChange={setAvailableWeekends}
          />

          <Button type="submit" loading={isSubmitting}>
            Save Changes
          </Button>
        </form>
      </Card>

      <Card className="p-6 space-y-3">
        <h2 className="font-semibold text-[var(--text)]">Verification Documents</h2>
        <div className="divide-y divide-[var(--border)]">
          {docs.map((doc) => (
            <div key={doc.name} className="py-3 flex items-center justify-between text-sm">
              <span className="font-medium text-[var(--text)]">{doc.name}</span>
              <span className="inline-flex items-center gap-1.5 capitalize text-xs text-[var(--muted)]">
                {DOC_ICON[doc.status] || DOC_ICON.pending} {doc.status}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
