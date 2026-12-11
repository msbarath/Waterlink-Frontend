import { useDocumentTitle } from '@/hooks'
import PageHeader from '@/components/ui/PageHeader'
import Card from '@/components/ui/Card'

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'We collect account details (name, email, phone, city), service addresses, booking history, and provider verification documents (GST certificate, trade license, insurance) solely to operate the marketplace.',
  },
  {
    title: '2. How We Use Your Data',
    body: 'Your service address and contact details are shared with the assigned provider only after you submit a request or confirm a booking. We never sell personal data to third-party advertisers.',
  },
  {
    title: '3. Local Storage & Demo Data',
    body: 'In this frontend demonstration build, all marketplace state and preferences are stored locally in your browser via localStorage.',
  },
  {
    title: '4. Data Retention & Deletion',
    body: 'You can update your profile, delete saved addresses, or contact support@waterlink.in to request account removal at any time.',
  },
]

export default function Privacy() {
  useDocumentTitle('Privacy Policy')
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <PageHeader
        title="Privacy Policy"
        description="Last updated: May 2024 • WaterLink Technologies Pvt. Ltd."
      />
      <Card className="p-6 sm:p-8 space-y-6">
        {SECTIONS.map((s) => (
          <section key={s.title} className="space-y-1.5">
            <h2 className="text-base font-semibold text-[var(--text)]">{s.title}</h2>
            <p className="text-sm text-[var(--muted)] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </Card>
    </div>
  )
}
