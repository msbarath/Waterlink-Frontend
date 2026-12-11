import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut, LayoutDashboard, ChevronDown, HelpCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { CATEGORIES } from '@/data/categories'
import { ROLE_DASHBOARDS, ROUTES } from '@/constants'
import Button from '@/components/ui/Button'
import { BrandMark } from '@/components/ui/BrandMark'
import clsx from 'clsx'

const NAV_LINKS = [
  { to: ROUTES.PRICING, label: 'Pricing' },
  { to: ROUTES.ABOUT, label: 'About' },
  { to: ROUTES.CONTACT, label: 'Contact' },
  { to: ROUTES.SUPPORT, label: 'Help' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const megaRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onOutside = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) setMegaOpen(false)
    }
    const onEsc = (e) => {
      if (e.key === 'Escape') setMegaOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onEsc)
    }
  }, [])

  const handleLogout = () => {
    logout()
    navigate(ROUTES.HOME)
  }

  return (
    <header
      className={clsx(
        'sticky top-0 z-40 transition-all duration-200 border-b',
        scrolled
          ? 'bg-[var(--surface)]/90 backdrop-blur-md border-[var(--border)] shadow-sm'
          : 'bg-[var(--surface)] border-[var(--border)]'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5 font-bold text-[var(--text)] text-lg focus-ring rounded-lg">
            <BrandMark size={30} />
            <span>WaterLink</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            <div ref={megaRef} className="relative">
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="true"
                onClick={() => setMegaOpen((o) => !o)}
                className={clsx(
                  'inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-ring',
                  megaOpen
                    ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/50'
                    : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
                )}
              >
                Services
                <ChevronDown size={14} className={clsx('transition-transform', megaOpen && 'rotate-180')} aria-hidden="true" />
              </button>

              {megaOpen && (
                <div className="absolute left-0 top-full mt-2 w-[540px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[var(--border)]">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Water Service Categories
                    </span>
                    <Link
                      to={ROUTES.SERVICES}
                      onClick={() => setMegaOpen(false)}
                      className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                    >
                      View all services
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/services/${cat.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="p-2.5 rounded-xl hover:bg-[var(--surface-muted)] transition-colors group"
                      >
                        <p className="text-sm font-medium text-[var(--text)] group-hover:text-primary-600 dark:group-hover:text-primary-400">
                          {cat.name}
                        </p>
                        <p className="text-xs text-[var(--muted)] line-clamp-1">{cat.description}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  clsx(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-ring',
                    isActive
                      ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/50'
                      : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={LayoutDashboard}
                  onClick={() => navigate(ROLE_DASHBOARDS[user.role] || ROUTES.CUSTOMER_DASHBOARD)}
                >
                  Dashboard
                </Button>
                <Button variant="outline" size="sm" leftIcon={LogOut} onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.LOGIN)}>
                  Login
                </Button>
                <Button size="sm" onClick={() => navigate(ROUTES.REGISTER)}>
                  Get Started
                </Button>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              className="p-2 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text)] focus-ring"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3 space-y-1">
          <NavLink
            to={ROUTES.SERVICES}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              clsx(
                'block px-3 py-2 rounded-lg text-sm font-medium',
                isActive ? 'text-primary-600 bg-primary-50 dark:bg-primary-950/50' : 'text-[var(--text)] hover:bg-[var(--surface-muted)]'
              )
            }
          >
            All Services
          </NavLink>
          {NAV_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'block px-3 py-2 rounded-lg text-sm font-medium',
                  isActive ? 'text-primary-600 bg-primary-50 dark:bg-primary-950/50' : 'text-[var(--text)] hover:bg-[var(--surface-muted)]'
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-[var(--border)] flex flex-col gap-2">
            {user ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={LayoutDashboard}
                  onClick={() => {
                    navigate(ROLE_DASHBOARDS[user.role] || ROUTES.CUSTOMER_DASHBOARD)
                    setMobileOpen(false)
                  }}
                >
                  Dashboard
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={LogOut}
                  onClick={() => {
                    handleLogout()
                    setMobileOpen(false)
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    navigate(ROUTES.LOGIN)
                    setMobileOpen(false)
                  }}
                >
                  Login
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    navigate(ROUTES.REGISTER)
                    setMobileOpen(false)
                  }}
                >
                  Get Started
                </Button>
              </>
            )}
            <Link
              to={ROUTES.SUPPORT}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 text-xs text-[var(--muted)] py-1"
            >
              <HelpCircle size={13} aria-hidden="true" /> Help Center
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
