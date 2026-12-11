import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useDocumentTitle } from '@/hooks'
import { ROLE_DASHBOARDS, ROUTES } from '@/constants'
import { DEMO_CREDENTIALS } from '@/config/demoUsers'
import { BrandMark } from '@/components/ui/BrandMark'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

const schema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password required'),
})

export default function Login() {
  useDocumentTitle('Sign In')
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async ({ email, password }) => {
    try {
      const user = await login(email, password)
      toast('Welcome back!', 'success')
      const defaultDash = ROLE_DASHBOARDS[user.role] || ROUTES.CUSTOMER_DASHBOARD
      navigate(from === '/' ? defaultDash : from, { replace: true })
    } catch {
      toast('Invalid email or password.', 'error')
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-3">
            <BrandMark size={40} />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Sign in to WaterLink</h1>
          <p className="text-[var(--muted)] text-sm mt-1">Access your dashboard and manage services.</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <div>
              <Input
                label="Password"
                type="password"
                placeholder="Your password"
                error={errors.password?.message}
                {...register('password')}
              />
              <div className="flex justify-end mt-1.5">
                <Link
                  to={ROUTES.FORGOT_PASSWORD}
                  className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </div>
            <Button type="submit" loading={isSubmitting} fullWidth>
              Sign In
            </Button>
          </form>
          <p className="text-center text-sm text-[var(--muted)] mt-4">
            No account?{' '}
            <Link to={ROUTES.REGISTER} className="text-primary-600 dark:text-primary-400 font-medium hover:underline">
              Register
            </Link>
          </p>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wide mb-3">
            Demo Credentials (Click to fill)
          </p>
          <div className="space-y-2">
            {DEMO_CREDENTIALS.map((d) => (
              <button
                key={d.role}
                type="button"
                onClick={() => {
                  setValue('email', d.email)
                  setValue('password', d.password)
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--surface-muted)] hover:bg-primary-50 dark:hover:bg-primary-950/40 text-sm transition-colors focus-ring"
              >
                <span className="font-medium text-[var(--text)]">{d.role}</span>
                <span className="text-[var(--muted)] font-mono text-xs">{d.email}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
