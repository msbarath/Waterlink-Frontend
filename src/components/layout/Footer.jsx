import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Mail, Phone } from 'lucide-react'
import { BrandMark } from '@/components/ui/BrandMark'
import { useToast } from '@/context/ToastContext'
import { ROUTES } from '@/constants'

export default function Footer() {
  const toast = useToast()
  const [email, setEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      toast('Please enter a valid email address.', 'warning')
      return
    }
    toast('Subscribed to WaterLink updates!', 'success')
    setEmail('')
  }

  return (
    <footer className="bg-slate-950 text-slate-400 mt-auto border-t border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5 text-white font-bold text-lg">
              <BrandMark size={28} />
              <span>WaterLink</span>
            </div>
            <p className="text-sm leading-relaxed max-w-sm">
              India&apos;s multi-vendor marketplace connecting households, apartments, and industries with verified water service professionals.
            </p>
            <div className="space-y-1.5 text-xs">
              <p className="flex items-center gap-2"><Phone size={13} className="text-teal-400" aria-hidden="true" /> +91 9655150590</p>
              <p className="flex items-center gap-2"><Mail size={13} className="text-teal-400" aria-hidden="true" /> support@waterlink.in</p>
            </div>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Services</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/services/tanker-supply" className="hover:text-white transition-colors">Tanker Supply</Link></li>
              <li><Link to="/services/borewell" className="hover:text-white transition-colors">Borewell Drilling</Link></li>
              <li><Link to="/services/plumbing" className="hover:text-white transition-colors">Plumbing</Link></li>
              <li><Link to="/services/ro-purification" className="hover:text-white transition-colors">RO / Purification</Link></li>
              <li><Link to="/services/water-testing" className="hover:text-white transition-colors">Water Testing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to={ROUTES.ABOUT} className="hover:text-white transition-colors">About</Link></li>
              <li><Link to={ROUTES.PRICING} className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link to={ROUTES.CONTACT} className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link to={ROUTES.SUPPORT} className="hover:text-white transition-colors">Help &amp; Support</Link></li>
              <li><Link to={ROUTES.TERMS} className="hover:text-white transition-colors">Terms</Link></li>
              <li><Link to={ROUTES.PRIVACY} className="hover:text-white transition-colors">Privacy</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-white text-sm font-semibold">Stay Updated</h4>
            <p className="text-xs">Seasonal water conservation tips &amp; service alerts.</p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Newsletter email"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <span>&copy; {new Date().getFullYear()} WaterLink Technologies Pvt. Ltd. All rights reserved.</span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
          >
            Back to top <ArrowUp size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
