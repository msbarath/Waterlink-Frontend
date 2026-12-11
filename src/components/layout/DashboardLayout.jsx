import { useState, useEffect, useMemo } from 'react'
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import {
  LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Bell, HelpCircle, ChevronRight, User,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAsync } from '@/hooks'
import { notificationService } from '@/services'
import { CATEGORIES } from '@/data/categories'
import { ROUTES, STORAGE_KEYS, ROLES } from '@/constants'
import { formatRelativeTime } from '@/utils'
import { BrandMark } from '@/components/ui/BrandMark'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/ui/Modal'
import DropdownMenu from '@/components/ui/DropdownMenu'
import clsx from 'clsx'

function SidebarContent({ navItems, title, collapsed, onClose }) {
  const groups = useMemo(() => {
    const map = new Map()
    navItems.forEach((item) => {
      const g = item.group || title
      if (!map.has(g)) map.set(g, [])
      map.get(g).push(item)
    })
    return Array.from(map.entries())
  }, [navItems, title])

  return (
    <div className="flex flex-col h-full">
      <div className={clsx('flex items-center gap-2.5 px-4 h-16 border-b border-[var(--border)]', collapsed && 'justify-center px-2')}>
        <Link to={ROUTES.HOME} className="flex items-center gap-2.5 focus-ring rounded-lg">
          <BrandMark size={28} />
          {!collapsed && <span className="font-bold text-[var(--text)] text-base">WaterLink</span>}
        </Link>
      </div>

      <nav aria-label={`${title} navigation`} className="flex-1 px-2.5 py-4 space-y-5 overflow-y-auto">
        {groups.map(([groupName, items]) => (
          <div key={groupName} className="space-y-1">
            {!collapsed && (
              <div className="px-3 text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-1.5">
                {groupName}
              </div>
            )}
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-ring',
                    collapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
                  )
                }
              >
                <item.icon size={17} className="shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="p-2.5 border-t border-[var(--border)] space-y-1">
        <NavLink
          to={ROUTES.SUPPORT}
          onClick={onClose}
          title={collapsed ? 'Help & Support' : undefined}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-ring',
              collapsed && 'justify-center px-2',
              isActive
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                : 'text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
            )
          }
        >
          <HelpCircle size={17} className="shrink-0" aria-hidden="true" />
          {!collapsed && <span>Help &amp; Support</span>}
        </NavLink>
      </div>
    </div>
  )
}

export default function DashboardLayout({ navItems, title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true'
    } catch {
      return false
    }
  })
  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdQuery, setCmdQuery] = useState('')
  const [bellOpen, setBellOpen] = useState(false)

  const { data: notifications = [], refetch: refetchNotifs } = useAsync(
    () => notificationService.getByUser(user?.id),
    [user?.id],
    { enabled: Boolean(user?.id) }
  )

  const unreadCount = useMemo(
    () => (notifications || []).filter((n) => !n.read).length,
    [notifications]
  )

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(collapsed))
    } catch {
      // ignore
    }
  }, [collapsed])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const breadcrumbs = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean)
    return parts.map((p, idx) => ({
      label: p.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      to: idx < parts.length - 1 ? '/' + parts.slice(0, idx + 1).join('/') : undefined,
    }))
  }, [location.pathname])

  const cmdItems = useMemo(() => {
    const base = [
      ...navItems.map((n) => ({ label: n.label, sub: title, to: n.to })),
      { label: 'Notifications', sub: 'Account', to: ROUTES.NOTIFICATIONS },
      { label: 'Help & Support', sub: 'Support', to: ROUTES.SUPPORT },
      ...CATEGORIES.slice(0, 5).map((c) => ({ label: c.name, sub: 'Service Category', to: `/services/${c.slug}` })),
    ]
    if (!cmdQuery.trim()) return base
    const q = cmdQuery.toLowerCase()
    return base.filter((i) => i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q))
  }, [navItems, title, cmdQuery])

  const handleLogout = () => {
    logout()
    navigate(ROUTES.HOME)
  }

  const profileRoute =
    user?.role === ROLES.PROVIDER
      ? ROUTES.PROVIDER_PROFILE_EDIT
      : user?.role === ROLES.CUSTOMER
      ? ROUTES.CUSTOMER_PROFILE
      : ROUTES.ADMIN_DASHBOARD

  const handleMarkAllRead = async () => {
    await notificationService.markAllRead(user.id)
    refetchNotifs()
  }

  return (
    <div className="flex h-screen bg-[var(--bg)] text-[var(--text)] overflow-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary-600 focus:text-white focus:text-sm"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside
        className={clsx(
          'hidden md:flex flex-col bg-[var(--surface)] border-r border-[var(--border)] shrink-0 transition-all duration-200 no-print',
          collapsed ? 'w-[68px]' : 'w-60'
        )}
      >
        <SidebarContent navItems={navItems} title={title} collapsed={collapsed} />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden no-print">
          <div className="absolute inset-0 bg-slate-950/50" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-[var(--surface)] shadow-xl border-r border-[var(--border)]">
            <SidebarContent navItems={navItems} title={title} collapsed={false} onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-[var(--surface)] border-b border-[var(--border)] px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text)] focus-ring"
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden md:inline-flex p-2 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--muted)] hover:text-[var(--text)] focus-ring"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--muted)] truncate">
              <span className="font-medium">{title}</span>
              {breadcrumbs.map((b) => (
                <span key={b.label} className="inline-flex items-center gap-1.5 truncate">
                  <ChevronRight size={12} aria-hidden="true" />
                  <span className="text-[var(--text)] font-medium truncate">{b.label}</span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors focus-ring"
              aria-label="Open quick search"
            >
              <Search size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Quick search…</span>
              <kbd className="hidden lg:inline px-1.5 py-0.5 text-[10px] rounded bg-[var(--surface-muted)] border border-[var(--border)]">
                Ctrl+K
              </kbd>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((o) => !o)}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={bellOpen}
                className="relative p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] transition-colors focus-ring"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                    <span className="text-sm font-semibold">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]">
                    {(notifications || []).length === 0 ? (
                      <p className="p-4 text-xs text-[var(--muted)] text-center">No notifications yet.</p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={async () => {
                            if (!n.read) {
                              await notificationService.markRead(n.id)
                              refetchNotifs()
                            }
                            setBellOpen(false)
                            if (n.link) navigate(n.link)
                          }}
                          className={clsx(
                            'w-full text-left px-4 py-3 hover:bg-[var(--surface-muted)] transition-colors',
                            !n.read && 'bg-primary-50/40 dark:bg-primary-950/20'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[var(--text)]">{n.title}</span>
                            <span className="text-[10px] text-[var(--muted)]">{formatRelativeTime(n.createdAt)}</span>
                          </div>
                          <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="p-2 border-t border-[var(--border)] text-center">
                    <Link
                      to={ROUTES.NOTIFICATIONS}
                      onClick={() => setBellOpen(false)}
                      className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline"
                    >
                      View all notifications
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <DropdownMenu
              trigger={
                <button
                  type="button"
                  aria-label="User menu"
                  className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg hover:bg-[var(--surface-muted)] transition-colors focus-ring"
                >
                  <Avatar name={user?.name} size="sm" />
                  <span className="hidden lg:block text-xs font-medium text-[var(--text)] max-w-[120px] truncate">
                    {user?.name}
                  </span>
                </button>
              }
              items={[
                { label: 'Profile', icon: User, onClick: () => navigate(profileRoute) },
                { label: 'Notifications', icon: Bell, onClick: () => navigate(ROUTES.NOTIFICATIONS) },
                { label: 'Help & Support', icon: HelpCircle, onClick: () => navigate(ROUTES.SUPPORT) },
                { divider: true },
                { label: 'Logout', icon: LogOut, danger: true, onClick: handleLogout },
              ]}
            />
          </div>
        </header>

        <main id="main-content" className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Command Palette Modal */}
      <Modal open={cmdOpen} onClose={() => setCmdOpen(false)} title="Quick Navigation" size="md">
        <div className="space-y-3">
          <input
            type="search"
            value={cmdQuery}
            onChange={(e) => setCmdQuery(e.target.value)}
            placeholder="Jump to a page or service..."
            aria-label="Jump to page"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] focus-ring"
          />
          <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]">
            {cmdItems.map((item) => (
              <button
                key={`${item.to}-${item.label}`}
                type="button"
                onClick={() => {
                  setCmdOpen(false)
                  setCmdQuery('')
                  navigate(item.to)
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-[var(--surface-muted)] rounded-lg transition-colors"
              >
                <span className="text-sm font-medium text-[var(--text)]">{item.label}</span>
                <span className="text-xs text-[var(--muted)]">{item.sub}</span>
              </button>
            ))}
            {cmdItems.length === 0 && (
              <p className="py-6 text-center text-sm text-[var(--muted)]">No matching pages found.</p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  )
}
