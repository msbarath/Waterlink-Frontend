# WaterLink

Multi-vendor water-services marketplace frontend for India. Connects customers with verified service providers across tanker supply, borewell, plumbing, pumps, tank cleaning, RO/purification, water testing, STP/ETP, rainwater harvesting, and industrial water infrastructure.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite 6 |
| Routing | React Router DOM v6 (lazy-loaded pages) |
| Styling | Tailwind CSS v3 + tailwindcss-animate |
| Forms | React Hook Form + Zod validation |
| Charts | Recharts |
| Icons | Lucide React |
| Date utils | date-fns |
| Persistence | `localStorage` (versioned JSON, key `wl_db_v1`) |
| Linting | ESLint 9 + eslint-plugin-react-hooks + oxlint |
| Formatting | Prettier |

---

## Setup

```bash
npm install
npm run dev        # Vite dev server → http://localhost:5173
npm run build      # Production build
npm run preview    # Preview production build
npm run lint       # ESLint (0 errors, 0 warnings target)
npm run lint:fix   # Auto-fix lint issues
npm run format     # Prettier format src/**/*.{js,jsx,css}
```

---

## Project Structure

```
src/
├── assets/              # Static images (hero.png, icons)
├── components/
│   ├── layout/          # App shells
│   │   ├── PublicLayout.jsx      # Navbar + Footer wrapper for public pages
│   │   ├── DashboardLayout.jsx   # Sidebar + topbar for authenticated dashboards
│   │   ├── RequireAuth.jsx       # Role-based route guard
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   ├── ui/              # Design-system primitives (30+ components)
│   │   ├── Button, Input, Select, Textarea, Switch, Badge, Avatar
│   │   ├── Modal, Drawer, ConfirmDialog, Toast, Tooltip
│   │   ├── DataTable, Pagination, FilterPanel, SearchInput
│   │   ├── StatCard, ProgressBar, StatusTimeline, Stepper
│   │   ├── Accordion, Tabs, DropdownMenu, ChoiceGroup
│   │   ├── DynamicForm, FileUpload, DatePicker, TimeSlotChips, TagInput
│   │   ├── Skeleton, EmptyState, PageHeader, SectionHeading, Breadcrumb
│   │   ├── Rating, CopyButton, BrandMark
│   │   └── Charts (via Recharts wrappers)
│   └── ErrorBoundary.jsx
├── config/
│   └── demoUsers.js     # Seed credentials for all three demo roles
├── constants/
│   └── index.js         # ROUTES, ROLES, BOOKING_STATUSES, PAYMENT_METHODS,
│                        # DEFAULT_COMMISSION_RATES, STORAGE_KEYS, color maps
├── context/
│   ├── AuthContext.jsx  # Session management (login/logout/register)
│   └── ToastContext.jsx # Global toast notifications
├── data/
│   ├── categories.js    # 10 service categories with sub-services & dynamic form fields
│   ├── providers.js     # Seed provider records
│   └── index.js         # Seed requests, quotations, bookings, reviews, addresses, payments
├── hooks/
│   ├── useAsync.js      # Generic async state handler
│   ├── useDebounce.js
│   ├── useDocumentTitle.js
│   └── index.js
├── pages/
│   ├── public/          # Unauthenticated pages
│   ├── customer/        # Customer dashboard pages
│   ├── provider/        # Provider dashboard pages
│   ├── admin/           # Admin dashboard pages
│   └── shared/          # Notifications, Support (all roles)
├── services/
│   ├── db.js            # localStorage CRUD layer (getCollection / setCollection / updateCollection / resetDemoData)
│   ├── categoryService.js
│   └── index.js         # Domain service functions (bookings, providers, payments, etc.)
├── utils/
│   └── index.js         # Shared utility helpers
├── router.jsx           # createBrowserRouter config with lazy page loading
├── main.jsx
└── index.css
```

---

## Service Categories

| Category | Sub-services |
|---|---|
| Tanker Supply | Drinking Water, Construction, Pool Filling, Emergency |
| Borewell | Drilling, Deepening, Casing, Maintenance, Hydro-fracturing |
| Plumbing | Leak Repair, Pipe Installation, Bathroom Fitting, Drain Cleaning, Heater, Overhead Tank |
| Pumps | Submersible, Monoblock, Booster, AMC, Solar |
| Tank Cleaning | Overhead, Underground Sump, Disinfection, Biofilm Removal |
| RO / Purification | RO Install, Filter Change, UV Purifier, Commercial RO, Softener |
| Water Testing | Basic/Comprehensive Drinking, Borewell Analysis, Effluent, Pool |
| STP / ETP | Design & Install, O&M, Compliance Audit, Sludge Management |
| Rainwater Harvesting | Rooftop System, Recharge Pit, Storage Tank, Feasibility Study |
| Industrial | Pipeline, Water Tower, Treatment Plant, Desalination, AMC, SCADA |

---

## Routes

### Public
| Path | Page |
|---|---|
| `/` | Home |
| `/services` | Service listing |
| `/services/:slug` | Service detail |
| `/providers/:id` | Provider public profile |
| `/pricing` | Pricing plans |
| `/about` | About |
| `/contact` | Contact |
| `/login` | Login |
| `/register` | Register |
| `/forgot-password` | Forgot password |
| `/terms` | Terms of service |
| `/privacy` | Privacy policy |
| `/support` | Support |
| `/403` | Forbidden |

### Customer (requires `customer` role)
| Path | Page |
|---|---|
| `/dashboard` | Overview stats |
| `/requests/new` | New service request (dynamic form) |
| `/requests` | All requests |
| `/requests/:id` | Request detail + quotations |
| `/bookings` | All bookings |
| `/bookings/:id` | Booking detail + status timeline |
| `/payments` | Payment history |
| `/addresses` | Saved addresses |
| `/reviews` | Submitted reviews |
| `/profile` | Profile settings |

### Provider (requires `provider` role)
| Path | Page |
|---|---|
| `/provider/dashboard` | Earnings overview + stats |
| `/provider/enquiries` | Incoming enquiries |
| `/provider/enquiries/:id` | Enquiry detail + quote submission |
| `/provider/bookings` | Active bookings |
| `/provider/earnings` | Earnings breakdown + charts |
| `/provider/subscription` | Subscription plan management |
| `/provider/profile` | Business profile editor |

### Admin (requires `admin` role)
| Path | Page |
|---|---|
| `/admin/dashboard` | Platform KPIs + reset demo data |
| `/admin/providers` | Provider directory + verification |
| `/admin/customers` | Customer directory |
| `/admin/bookings` | All platform bookings |
| `/admin/disputes` | Dispute management |
| `/admin/sponsored` | Sponsored ad slots |
| `/admin/commission` | Per-category commission rates |
| `/admin/audit-logs` | Admin action audit trail |

### Shared (any authenticated role)
| Path | Page |
|---|---|
| `/notifications` | Notification centre |

---

## Booking Lifecycle

```
Request Received → Quotation Submitted → Booking Confirmed
  → Provider Assigned → Service Scheduled → Work Started
  → Service Completed → Customer Confirmation Pending
  → Closed  (or Cancelled at any stage)
```

---

## Data Layer

All state is persisted in `localStorage` under key `wl_db_v1` (version 1). The `db` object in `src/services/db.js` exposes:

- `db.getCollection(name)` — read an array collection
- `db.setCollection(name, items)` — overwrite a collection
- `db.updateCollection(name, updater)` — functional update
- `db.resetDemoData()` — restore all seed data

Collections: `users`, `providers`, `customers`, `requests`, `quotations`, `bookings`, `reviews`, `addresses`, `payments`, `disputes`, `commissionRates`, `notifications`, `auditLogs`, `supportTickets`.

---

## Demo Accounts

Password for all accounts: **`demo123`**

| Role | Email | ID |
|---|---|---|
| Customer | `customer@demo.com` | `c1` |
| Provider | `provider@demo.com` | `p1` (providerId: `2`) |
| Admin | `admin@demo.com` | `a1` |

---

## Commission Rates (defaults)

| Category | Rate |
|---|---|
| Tanker Supply | 8% |
| Borewell | 6% |
| Plumbing | 10% |
| Pumps | 8% |
| Tank Cleaning | 10% |
| RO / Purification | 10% |
| Water Testing | 12% |
| STP / ETP | 5% |
| Rainwater Harvesting | 6% |
| Industrial | 4% |

Rates are editable live from `/admin/commission`.

---

## Payment Methods

- UPI (GPay, PhonePe, Paytm)
- Credit / Debit Card (Visa, Mastercard, RuPay)
- Net Banking (all major Indian banks)
- Pay After Service

---

## Design System

- Font: Inter Variable
- Primary palette: Blue (`#1d4ed8`)
- Accent palette: Teal (`#0d9488`)
- Semantic colors: `success` (green), `warning` (amber), `danger` (red), `info` (sky)
- Dark mode: `class` strategy via Tailwind
- Border radius: `sm` 0.5rem / `md` 0.75rem / `lg` 1rem

---

## Developer Utilities

**Reset demo data**
- Click **Reset Demo Data** on `/admin/dashboard`, or run in DevTools:
  ```js
  localStorage.removeItem('wl_db_v1')
  ```

**Simulate network failures**
```js
// 20% failure rate
localStorage.setItem('wl_sim_fail', '0.2')
// Disable
localStorage.removeItem('wl_sim_fail')
```

**Storage keys**
| Key | Purpose |
|---|---|
| `wl_db_v1` | Main database |
| `wl_session` | Auth session |
| `wl_sidebar_collapsed` | Sidebar state |
| `wl_request_draft` | New request draft |
| `wl_sim_fail` | Failure simulation rate |
