import { useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '@/hooks'
import Button from '@/components/ui/Button'

export default function NotFound() {
  useDocumentTitle('Page Not Found')
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <div className="text-8xl font-bold text-[var(--border)] mb-4 select-none">404</div>
      <h1 className="text-2xl font-bold text-[var(--text)] mb-2">Page Not Found</h1>
      <p className="text-[var(--muted)] mb-6">The page you are looking for does not exist or has been moved.</p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Go Back
        </Button>
        <Button onClick={() => navigate('/')}>Go Home</Button>
      </div>
    </div>
  )
}
