import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { LifeBuoy, Send } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { supportService } from '@/services'
import { formatDate } from '@/utils'
import PageHeader from '@/components/ui/PageHeader'
import Accordion from '@/components/ui/Accordion'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

const FAQ_ITEMS = [
  {
    question: 'How does WaterLink verify service providers?',
    answer: 'Every provider undergoes GST, trade license, and identity verification by our operations team before receiving the Verified badge.',
  },
  {
    question: 'Do you certify drinking water quality?',
    answer: 'Water quality reports are issued exclusively by qualified, NABL-accredited water testing laboratories booked through the Water Testing category.',
  },
  {
    question: 'How do payments and refunds work?',
    answer: 'You can pay via UPI, Card, Net Banking, or Pay After Service. Funds are settled to providers after you confirm completion.',
  },
  {
    question: 'Can I cancel a service request?',
    answer: 'Yes. Open any pending request from My Requests and click Cancel Request before a booking is confirmed.',
  },
]

const ticketSchema = z.object({
  subject: z.string().min(4, 'Subject is required'),
  category: z.string().min(1, 'Select a category'),
  message: z.string().min(10, 'Please describe your issue (min 10 characters)'),
})

export default function Support() {
  useDocumentTitle('Help & Support')
  const { user } = useAuth()
  const toast = useToast()

  const { data: tickets = [], refetch } = useAsync(
    () => supportService.getTickets(user?.id),
    [user?.id]
  )

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(ticketSchema),
    defaultValues: { category: 'Booking' },
  })

  const onSubmit = async (data) => {
    await supportService.createTicket({ ...data, userId: user?.id || 'guest' })
    toast('Support ticket submitted! Our team will respond shortly.', 'success')
    reset({ subject: '', category: 'Booking', message: '' })
    refetch()
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <PageHeader
        title="Help & Support"
        description="Browse frequently asked questions or raise a support ticket."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text)]">Frequently Asked Questions</h2>
          <Accordion items={FAQ_ITEMS} />
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <LifeBuoy size={18} className="text-primary-600 dark:text-primary-400" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[var(--text)]">Raise a Support Ticket</h2>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input label="Subject" placeholder="Brief summary of your issue" error={errors.subject?.message} {...register('subject')} />
              <Select
                label="Category"
                options={[
                  { value: 'Booking', label: 'Booking & Scheduling' },
                  { value: 'Billing', label: 'Billing & Invoices' },
                  { value: 'Verification', label: 'Provider Verification' },
                  { value: 'Technical', label: 'Account & Technical' },
                ]}
                error={errors.category?.message}
                {...register('category')}
              />
              <Textarea label="Message" rows={4} placeholder="Provide booking ID or relevant details..." error={errors.message?.message} {...register('message')} />
              <Button type="submit" loading={isSubmitting} leftIcon={Send}>
                Submit Ticket
              </Button>
            </form>
          </Card>

          {tickets.length > 0 && (
            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--text)]">Your Recent Tickets</h3>
              <div className="divide-y divide-[var(--border)]">
                {tickets.map((t) => (
                  <div key={t.id} className="py-2.5 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-[var(--text)]">{t.subject}</p>
                      <p className="text-xs text-[var(--muted)]">{t.category} &bull; {formatDate(t.createdAt)}</p>
                    </div>
                    <Badge label={t.status} color={t.status === 'open' ? 'amber' : 'green'} />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
