import { lazy, Suspense } from 'react'
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration } from 'react-router-dom'
import { ROLES } from '@/constants'
import { useAuth } from '@/context/AuthContext'
import PublicLayout from '@/components/layout/PublicLayout'
import DashboardLayout from '@/components/layout/DashboardLayout'
import RequireAuth from '@/components/layout/RequireAuth'
import RouteError from '@/pages/public/RouteError'
import {
  LayoutDashboard, FileText, BookOpen, CreditCard, MapPin, Star, User,
  Briefcase, TrendingUp, ShieldCheck, Users,
  AlertTriangle, DollarSign, ClipboardList, Crown, History, Megaphone,
} from 'lucide-react'

const PageFallback = () => (
  <div className="flex flex-col items-center justify-center h-64 gap-3">
    <div className="w-8 h-8 rounded-full border-2 border-primary-600 border-t-transparent animate-spin" />
    <span className="text-xs text-[var(--muted)]">Loading page…</span>
  </div>
)

function Lazy({ component: Component }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Component />
    </Suspense>
  )
}

const mkLazy = (importFn) => {
  const Component = lazy(importFn)
  return <Lazy component={Component} />
}

function RootShell() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  )
}

const CUSTOMER_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true, group: 'Overview' },
  { to: '/requests/new', label: 'New Request', icon: FileText, group: 'Services' },
  { to: '/requests', label: 'My Requests', icon: ClipboardList, group: 'Services' },
  { to: '/bookings', label: 'Bookings', icon: BookOpen, group: 'Services' },
  { to: '/payments', label: 'Payments', icon: CreditCard, group: 'Account' },
  { to: '/addresses', label: 'Addresses', icon: MapPin, group: 'Account' },
  { to: '/reviews', label: 'Reviews', icon: Star, group: 'Account' },
  { to: '/profile', label: 'Profile', icon: User, group: 'Account' },
]

const PROVIDER_NAV = [
  { to: '/provider/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true, group: 'Overview' },
  { to: '/provider/enquiries', label: 'Enquiries', icon: Briefcase, group: 'Work' },
  { to: '/provider/bookings', label: 'Bookings', icon: BookOpen, group: 'Work' },
  { to: '/provider/earnings', label: 'Earnings', icon: TrendingUp, group: 'Business' },
  { to: '/provider/subscription', label: 'Subscription', icon: Crown, group: 'Business' },
  { to: '/provider/profile', label: 'Profile', icon: User, group: 'Business' },
]

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true, group: 'Overview' },
  { to: '/admin/providers', label: 'Providers', icon: ShieldCheck, group: 'Directory' },
  { to: '/admin/customers', label: 'Customers', icon: Users, group: 'Directory' },
  { to: '/admin/bookings', label: 'Bookings', icon: BookOpen, group: 'Operations' },
  { to: '/admin/disputes', label: 'Disputes', icon: AlertTriangle, group: 'Operations' },
  { to: '/admin/sponsored', label: 'Sponsored Ads', icon: Megaphone, group: 'Operations' },
  { to: '/admin/commission', label: 'Commission', icon: DollarSign, group: 'Settings' },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: History, group: 'Settings' },
]

function CustomerLayout() {
  return (
    <RequireAuth role={ROLES.CUSTOMER}>
      <DashboardLayout navItems={CUSTOMER_NAV} title="Customer" />
    </RequireAuth>
  )
}

function ProviderLayout() {
  return (
    <RequireAuth role={ROLES.PROVIDER}>
      <DashboardLayout navItems={PROVIDER_NAV} title="Provider" />
    </RequireAuth>
  )
}

function AdminLayout() {
  return (
    <RequireAuth role={ROLES.ADMIN}>
      <DashboardLayout navItems={ADMIN_NAV} title="Admin" />
    </RequireAuth>
  )
}

function AnyRoleDashboardLayout() {
  const { user } = useAuth()
  const nav =
    user?.role === ROLES.PROVIDER
      ? PROVIDER_NAV
      : user?.role === ROLES.ADMIN
      ? ADMIN_NAV
      : CUSTOMER_NAV
  const label =
    user?.role === ROLES.PROVIDER
      ? 'Provider'
      : user?.role === ROLES.ADMIN
      ? 'Admin'
      : 'Customer'
  return (
    <RequireAuth>
      <DashboardLayout navItems={nav} title={label} />
    </RequireAuth>
  )
}

const router = createBrowserRouter([
  {
    element: <RootShell />,
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: '/', element: mkLazy(() => import('@/pages/public/Home')) },
          { path: '/services', element: mkLazy(() => import('@/pages/public/Services')) },
          { path: '/services/:slug', element: mkLazy(() => import('@/pages/public/ServiceDetail')) },
          { path: '/providers/:id', element: mkLazy(() => import('@/pages/public/ProviderProfile')) },
          { path: '/pricing', element: mkLazy(() => import('@/pages/public/Pricing')) },
          { path: '/about', element: mkLazy(() => import('@/pages/public/About')) },
          { path: '/contact', element: mkLazy(() => import('@/pages/public/Contact')) },
          { path: '/login', element: mkLazy(() => import('@/pages/public/Login')) },
          { path: '/register', element: mkLazy(() => import('@/pages/public/Register')) },
          { path: '/forgot-password', element: mkLazy(() => import('@/pages/public/ForgotPassword')) },
          { path: '/terms', element: mkLazy(() => import('@/pages/public/Terms')) },
          { path: '/privacy', element: mkLazy(() => import('@/pages/public/Privacy')) },
          { path: '/support', element: mkLazy(() => import('@/pages/shared/Support')) },
          { path: '/403', element: mkLazy(() => import('@/pages/public/Forbidden')) },
          { path: '*', element: mkLazy(() => import('@/pages/public/NotFound')) },
        ],
      },
      {
        element: <AnyRoleDashboardLayout />,
        children: [
          { path: '/notifications', element: mkLazy(() => import('@/pages/shared/Notifications')) },
        ],
      },
      {
        element: <CustomerLayout />,
        children: [
          { path: '/dashboard', element: mkLazy(() => import('@/pages/customer/Dashboard')) },
          { path: '/requests/new', element: mkLazy(() => import('@/pages/customer/NewRequest')) },
          { path: '/requests', element: mkLazy(() => import('@/pages/customer/Requests')) },
          { path: '/requests/:id', element: mkLazy(() => import('@/pages/customer/RequestDetail')) },
          { path: '/bookings', element: mkLazy(() => import('@/pages/customer/Bookings')) },
          { path: '/bookings/:id', element: mkLazy(() => import('@/pages/customer/BookingDetail')) },
          { path: '/payments', element: mkLazy(() => import('@/pages/customer/Payments')) },
          { path: '/addresses', element: mkLazy(() => import('@/pages/customer/Addresses')) },
          { path: '/reviews', element: mkLazy(() => import('@/pages/customer/Reviews')) },
          { path: '/profile', element: mkLazy(() => import('@/pages/customer/Profile')) },
        ],
      },
      {
        element: <ProviderLayout />,
        children: [
          { path: '/provider/dashboard', element: mkLazy(() => import('@/pages/provider/Dashboard')) },
          { path: '/provider/enquiries', element: mkLazy(() => import('@/pages/provider/Enquiries')) },
          { path: '/provider/enquiries/:id', element: mkLazy(() => import('@/pages/provider/EnquiryDetail')) },
          { path: '/provider/bookings', element: mkLazy(() => import('@/pages/provider/Bookings')) },
          { path: '/provider/profile', element: mkLazy(() => import('@/pages/provider/Profile')) },
          { path: '/provider/earnings', element: mkLazy(() => import('@/pages/provider/Earnings')) },
          { path: '/provider/subscription', element: mkLazy(() => import('@/pages/provider/Subscription')) },
        ],
      },
      {
        element: <AdminLayout />,
        children: [
          { path: '/admin/dashboard', element: mkLazy(() => import('@/pages/admin/Dashboard')) },
          { path: '/admin/providers', element: mkLazy(() => import('@/pages/admin/Providers')) },
          { path: '/admin/customers', element: mkLazy(() => import('@/pages/admin/Customers')) },
          { path: '/admin/bookings', element: mkLazy(() => import('@/pages/admin/Bookings')) },
          { path: '/admin/disputes', element: mkLazy(() => import('@/pages/admin/Disputes')) },
          { path: '/admin/commission', element: mkLazy(() => import('@/pages/admin/Commission')) },
          { path: '/admin/audit-logs', element: mkLazy(() => import('@/pages/admin/AuditLogs')) },
          { path: '/admin/sponsored', element: mkLazy(() => import('@/pages/admin/Sponsored')) },
        ],
      },
    ],
  },
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}
