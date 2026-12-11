import { Target, Eye, Users } from 'lucide-react'
import { useDocumentTitle } from '@/hooks'
import { BrandMark } from '@/components/ui/BrandMark'
import Card from '@/components/ui/Card'

export default function About() {
  useDocumentTitle('About Us')
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center space-y-3">
        <div className="flex justify-center">
          <BrandMark size={44} />
        </div>
        <h1 className="text-3xl font-bold text-[var(--text)]">About WaterLink</h1>
        <p className="text-[var(--muted)] text-lg">One Platform. Every Water Need.</p>
      </div>

      <div className="space-y-4 text-[var(--muted)] text-base leading-relaxed">
        <p>
          WaterLink is India&apos;s multi-vendor marketplace dedicated exclusively to water services.
          We connect households, apartments, businesses, and industries with verified providers
          across tanker supply, borewell drilling, plumbing, pump services, tank cleaning, RO purification,
          water testing, STP/ETP treatment, rainwater harvesting, and large-scale infrastructure.
        </p>
        <p>
          Our platform ensures transparency through document-verified provider profiles, verified customer reviews,
          and a structured quotation workflow so you always make an informed decision.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Target, title: 'Our Mission', desc: 'Make quality water services accessible, transparent, and reliable for every Indian household and business.' },
          { icon: Eye, title: 'Our Vision', desc: 'A future where no property struggles to find a trustworthy water service provider.' },
          { icon: Users, title: 'Our Team', desc: 'Water industry veterans, technologists, and customer experience specialists.' },
        ].map((item) => (
          <Card key={item.title} className="p-6 text-center">
            <div className="flex justify-center mb-3">
              <div className="p-3 bg-primary-50 dark:bg-primary-950/50 rounded-xl">
                <item.icon size={22} className="text-primary-600 dark:text-primary-400" aria-hidden="true" />
              </div>
            </div>
            <h2 className="font-semibold text-[var(--text)] mb-2">{item.title}</h2>
            <p className="text-sm text-[var(--muted)]">{item.desc}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
        {[
          { value: '10+', label: 'Service Categories' },
          { value: '450+', label: 'Verified Providers' },
          { value: '4.8 / 5', label: 'Average Rating' },
        ].map((stat) => (
          <Card key={stat.label} className="p-5">
            <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-1 tabular-nums">{stat.value}</div>
            <div className="text-xs text-[var(--muted)]">{stat.label}</div>
          </Card>
        ))}
      </div>
    </div>
  )
}
