import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Droplets } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useDocumentTitle } from '@/hooks'
import { ROLES, ROUTES } from '@/constants'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

const schema = z
  .object({
    name: z.string().min(2, 'Name required'),
    email: z.string().email('Valid email required'),
    city: z.string().min(2, 'City required'),
    password: z.string().min(6, 'Minimum 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export default function Register() {
  useDocumentTitle('Create Account')
  const [params] = useSearchParams()
  const [role, setRole] = useState(params.get('role') === 'provider' ? ROLES.PROVIDER : ROLES.CUSTOMER)
  const { register: registerUser } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { city: 'Bengaluru' },
  })

  const onSubmit = async (data) => {
    try {
      const user = await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        city: data.city,
        role,
      })
      toast(
        role === ROLES.PROVIDER
          ? 'Provider account created! Your verification is pending admin review.'
          : 'Account created! Welcome to WaterLink.',
        'success'
      )
      navigate(user.role === ROLES.PROVIDER ? ROUTES.PROVIDER_DASHBOARD : ROUTES.CUSTOMER_DASHBOARD, {
        replace: true,
      })
    } catch (err) {
      toast(err?.message || 'Registration failed. Please try again.', 'error')
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-3">
            <Droplets size={36} className="text-primary-600" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Create your account</h1>
          <p className="text-[var(--muted)] text-sm mt-1">Join WaterLink today.</p>
        </div>

        <Card className="p-6">
          <div className="flex rounded-lg border border-[var(--border)] p-1 mb-5" role="group" aria-label="Account role">
            {[
              { value: ROLES.CUSTOMER, label: 'Customer' },
              { value: ROLES.PROVIDER, label: 'Provider' },
            ].map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                  role === r.value
                    ? 'bg-primary-600 text-white'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label={role === ROLES.PROVIDER ? 'Business Name' : 'Full Name'}
              placeholder={role === ROLES.PROVIDER ? 'Your business name' : 'Your full name'}
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="City"
              placeholder="e.g. Bengaluru"
              error={errors.city?.message}
              {...register('city')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Min. 6 characters"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Repeat password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            <Button type="submit" loading={isSubmitting} className="w-full">
              Create {role === ROLES.PROVIDER ? 'Provider' : 'Customer'} Account
            </Button>
          </form>
          <p className="text-center text-sm text-[var(--muted)] mt-4">
            Already have an account?{' '}
            <Link to={ROUTES.LOGIN} className="text-primary-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
