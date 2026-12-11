import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { MailCheck, ArrowLeft } from 'lucide-react'
import { useDocumentTitle } from '@/hooks'
import { useToast } from '@/context/ToastContext'
import { ROUTES } from '@/constants'
import { BrandMark } from '@/components/ui/BrandMark'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
})

export default function ForgotPassword() {
  useDocumentTitle('Reset Password')
  const toast = useToast()
  const [sentTo, setSentTo] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async ({ email }) => {
    await new Promise((r) => setTimeout(r, 400))
    setSentTo(email)
    toast('Password reset instructions sent.', 'success')
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-3">
            <BrandMark size={40} />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Reset your password</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            We&apos;ll send a recovery link to your registered email.
          </p>
        </div>

        <Card className="p-6">
          {sentTo ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <MailCheck size={24} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--text)]">Check your inbox</h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  If an account exists for <span className="font-medium text-[var(--text)]">{sentTo}</span>, you&apos;ll receive a reset link shortly.
                </p>
              </div>
              <Link to={ROUTES.LOGIN} className="inline-block">
                <Button variant="outline" leftIcon={ArrowLeft}>Back to Sign In</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register('email')}
              />
              <Button type="submit" loading={isSubmitting} fullWidth>
                Send Reset Link
              </Button>
              <div className="text-center pt-1">
                <Link to={ROUTES.LOGIN} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}
