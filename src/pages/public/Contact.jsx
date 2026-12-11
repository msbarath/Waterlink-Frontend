import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Phone, CheckCircle2 } from 'lucide-react'
import { useDocumentTitle } from '@/hooks'
import { useToast } from '@/context/ToastContext'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  subject: z.string().min(3, 'Subject required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

export default function Contact() {
  useDocumentTitle('Contact Us')
  const toast = useToast()
  const [submitted, setSubmitted] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 450))
    setSubmitted(true)
    toast('Message sent! We will get back to you within 24 hours.', 'success')
    reset()
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="text-center max-w-xl mx-auto">
        <h1 className="text-3xl font-bold text-[var(--text)] mb-2">Contact Us</h1>
        <p className="text-[var(--muted)]">We are here to help households, apartments, and providers across India.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-4">
          {[
            { icon: Mail, label: 'Email', value: 'support@waterlink.in' },
            { icon: Phone, label: 'Phone', value: '+91 9655150590' },
          ].map((item) => (
            <Card key={item.label} className="p-4 flex items-start gap-3">
              <div className="p-2.5 bg-primary-50 dark:bg-primary-950/50 rounded-xl shrink-0">
                <item.icon size={17} className="text-primary-600 dark:text-primary-400" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-medium text-[var(--muted)] mb-0.5">{item.label}</div>
                <div className="text-sm font-medium text-[var(--text)]">{item.value}</div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="md:col-span-2 p-6">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 size={26} aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-[var(--text)]">Thank you for reaching out</h2>
              <p className="text-sm text-[var(--muted)] max-w-sm mx-auto">
                Your message has been logged. Our support team typically replies within 24 hours.
              </p>
              <Button variant="outline" onClick={() => setSubmitted(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <>
              <h2 className="font-semibold text-[var(--text)] mb-4">Send a Message</h2>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Name" placeholder="Your name" error={errors.name?.message} {...register('name')} />
                  <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
                </div>
                <Input label="Subject" placeholder="How can we help?" error={errors.subject?.message} {...register('subject')} />
                <Textarea label="Message" placeholder="Describe your query..." rows={4} error={errors.message?.message} {...register('message')} />
                <Button type="submit" loading={isSubmitting}>
                  Send Message
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
