import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { addressService } from '@/services'
import { useToast } from '@/context/ToastContext'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { MapPin, Plus, Trash2 } from 'lucide-react'

const schema = z.object({
  label: z.string().min(1, 'Label required'),
  line1: z.string().min(3, 'Address required'),
  city: z.string().min(2, 'City required'),
  state: z.string().min(2, 'State required'),
  pincode: z.string().length(6, '6-digit pincode'),
})

export default function Addresses() {
  useDocumentTitle('Saved Addresses')
  const { user } = useAuth()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const { data: addresses = [], loading, error, refetch } = useAsync(
    () => addressService.getAll(user.id),
    [user.id]
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (data) => {
    await addressService.create({ ...data, customerId: user.id, isDefault: false })
    toast('Address added.', 'success')
    reset()
    setOpen(false)
    refetch()
  }

  const handleDelete = async (id) => {
    await addressService.delete(id)
    toast('Address removed.', 'info')
    refetch()
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Saved Addresses"
        description="Manage your service locations."
        actions={
          <Button leftIcon={Plus} onClick={() => setOpen(true)}>
            Add Address
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState variant="error" title="Could not load addresses" description={error} onRetry={refetch} />
      ) : !addresses?.length ? (
        <EmptyState
          icon={MapPin}
          title="No addresses saved"
          description="Add an address to speed up future requests."
          action={() => setOpen(true)}
          actionLabel="Add Address"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {addresses.map((addr) => (
            <Card key={addr.id} className="p-4 space-y-1.5">
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-primary-600 dark:text-primary-400" aria-hidden="true" />
                  <span className="font-medium text-[var(--text)]">{addr.label}</span>
                </div>
                <div className="flex items-center gap-1">
                  {addr.isDefault && <Badge label="Default" color="green" />}
                  <button
                    type="button"
                    onClick={() => handleDelete(addr.id)}
                    className="p-1 text-[var(--muted)] hover:text-red-500 transition-colors rounded focus-ring"
                    aria-label={`Delete ${addr.label} address`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[var(--text)]">{addr.line1}</p>
              {addr.line2 && <p className="text-sm text-[var(--muted)]">{addr.line2}</p>}
              <p className="text-xs text-[var(--muted)]">
                {addr.city}, {addr.state} - {addr.pincode}
              </p>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => {
          setOpen(false)
          reset()
        }}
        title="Add New Address"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false)
                reset()
              }}
            >
              Cancel
            </Button>
            <Button form="addr-form" type="submit" loading={isSubmitting}>
              Save
            </Button>
          </>
        }
      >
        <form id="addr-form" onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Input label="Label" placeholder="Home / Office / Site" error={errors.label?.message} {...register('label')} />
          <Input label="Address Line 1" placeholder="Street, building, area" error={errors.line1?.message} {...register('line1')} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City" placeholder="City" error={errors.city?.message} {...register('city')} />
            <Input label="State" placeholder="State" error={errors.state?.message} {...register('state')} />
          </div>
          <Input label="Pincode" placeholder="6-digit pincode" error={errors.pincode?.message} {...register('pincode')} />
        </form>
      </Modal>
    </div>
  )
}
