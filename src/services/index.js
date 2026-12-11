import { db } from '@/services/db'
import { delay } from '@/utils'
import { BOOKING_STATUSES, VERIFICATION_STATUSES, DISPUTE_STATUSES } from '@/constants'

function addAuditLog(actor, action, target, note = '') {
  db.updateCollection('auditLogs', (logs) => [
    {
      id: `aud-${Date.now()}`,
      actor: actor || 'Admin User',
      action,
      target,
      note,
      timestamp: new Date().toISOString(),
    },
    ...logs,
  ])
}

function addNotification(userId, title, message, link = '/notifications') {
  if (!userId) return
  db.updateCollection('notifications', (list) => [
    {
      id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString(),
      link,
    },
    ...list,
  ])
}

export const requestService = {
  getAll: async (customerId) => {
    await delay()
    const requests = db.getCollection('requests')
    const quotations = db.getCollection('quotations')
    return requests
      .filter((r) => r.customerId === customerId)
      .map((r) => ({
        ...r,
        quotationCount: quotations.filter((q) => q.requestId === r.id).length,
      }))
  },
  getById: async (id) => {
    await delay()
    const req = db.getCollection('requests').find((r) => r.id === id)
    if (!req) return null
    const quotations = db.getCollection('quotations').filter((q) => q.requestId === id)
    return { ...req, quotationCount: quotations.length }
  },
  create: async (data) => {
    await delay(300, 600)
    const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString()
    const req = {
      id: `req-${Date.now()}`,
      createdAt: new Date().toISOString(),
      expiresAt,
      status: BOOKING_STATUSES.REQUEST_RECEIVED,
      quotations: [],
      ...data,
    }
    db.updateCollection('requests', (list) => [req, ...list])
    return req
  },
  update: async (id, updates) => {
    await delay(250, 500)
    let updated = null
    db.updateCollection('requests', (list) =>
      list.map((r) => {
        if (r.id !== id) return r
        updated = { ...r, ...updates }
        return updated
      })
    )
    return updated
  },
  cancel: async (id, reason = 'Cancelled by customer') => {
    await delay(250, 500)
    let updated = null
    db.updateCollection('requests', (list) =>
      list.map((r) => {
        if (r.id !== id) return r
        updated = { ...r, status: BOOKING_STATUSES.CANCELLED, cancelReason: reason }
        return updated
      })
    )
    return updated
  },
  getQuotations: async (requestId) => {
    await delay()
    return db.getCollection('quotations').filter((q) => q.requestId === requestId)
  },
}

export const bookingService = {
  getAll: async (customerId) => {
    await delay()
    return db.getCollection('bookings').filter((b) => b.customerId === customerId)
  },
  getById: async (id) => {
    await delay()
    return db.getCollection('bookings').find((b) => b.id === id) || null
  },
  getByProvider: async (providerId) => {
    await delay()
    return db.getCollection('bookings').filter((b) => b.providerId === providerId)
  },
  confirm: async (requestId, quotationId, paymentMethod = 'upi') => {
    await delay(300, 600)
    const bookings = db.getCollection('bookings')
    const existing = bookings.find(
      (b) => b.requestId === requestId && b.status !== BOOKING_STATUSES.CANCELLED
    )
    if (existing) {
      throw new Error('This request already has an active booking.')
    }

    const q = db.getCollection('quotations').find((item) => item.id === quotationId)
    const r = db.getCollection('requests').find((item) => item.id === requestId)
    if (!q || !r) throw new Error('Request or quotation not found.')

    const amount = q.price + (q.extraCharges || 0)
    const now = new Date().toISOString()
    const bk = {
      id: `bk-${Date.now()}`,
      requestId,
      quotationId,
      customerId: r.customerId,
      providerId: q.providerId,
      categoryId: r.categoryId,
      subService: r.subService,
      address: r.address,
      amount,
      scheduledDate: q.availability,
      status: BOOKING_STATUSES.BOOKING_CONFIRMED,
      paymentMethod,
      events: [
        { status: BOOKING_STATUSES.REQUEST_RECEIVED, timestamp: r.createdAt || now, actor: 'Customer', note: 'Service request submitted' },
        { status: BOOKING_STATUSES.QUOTATION_SUBMITTED, timestamp: q.submittedAt || now, actor: 'Provider', note: 'Quotation accepted' },
        { status: BOOKING_STATUSES.BOOKING_CONFIRMED, timestamp: now, actor: 'Customer', note: `Booking confirmed (${paymentMethod.toUpperCase()})` },
      ],
    }

    db.updateCollection('bookings', (list) => [bk, ...list])
    db.updateCollection('requests', (list) =>
      list.map((req) => (req.id === requestId ? { ...req, status: BOOKING_STATUSES.BOOKING_CONFIRMED } : req))
    )

    const payStatus = paymentMethod === 'pay_after_service' ? 'pending' : 'paid'
    const payment = {
      id: `pay-${Date.now()}`,
      bookingId: bk.id,
      amount,
      status: payStatus,
      method: paymentMethod.toUpperCase(),
      date: now.slice(0, 10),
    }
    db.updateCollection('payments', (list) => [payment, ...list])

    const providerUser = db.getCollection('users').find((u) => u.providerId === q.providerId)
    if (providerUser) {
      addNotification(
        providerUser.id,
        'New booking confirmed',
        `Booking ${bk.id} for ${r.subService} was confirmed.`,
        '/provider/bookings'
      )
    }

    return bk
  },
  updateStatus: async (bookingId, nextStatus, { actor = 'Provider', note = '', staffName = '', scheduledDate = '', evidence = null } = {}) => {
    await delay(250, 500)
    let updated = null
    const now = new Date().toISOString()
    db.updateCollection('bookings', (list) =>
      list.map((bk) => {
        if (bk.id !== bookingId) return bk
        const event = {
          status: nextStatus,
          timestamp: now,
          actor,
          note: note || (staffName ? `Assigned to ${staffName}` : ''),
        }
        updated = {
          ...bk,
          status: nextStatus,
          ...(staffName ? { assignedStaff: staffName } : {}),
          ...(scheduledDate ? { scheduledDate } : {}),
          ...(evidence ? { completionEvidence: [...(bk.completionEvidence || []), evidence] } : {}),
          events: [...(bk.events || []), event],
        }
        return updated
      })
    )
    if (!updated) throw new Error('Booking not found')

    db.updateCollection('requests', (list) =>
      list.map((req) => (req.id === updated.requestId ? { ...req, status: nextStatus } : req))
    )

    if (nextStatus === BOOKING_STATUSES.SERVICE_COMPLETED) {
      addNotification(
        updated.customerId,
        'Service marked completed',
        `Please confirm completion for ${updated.subService} (${updated.id}).`,
        `/bookings/${updated.id}`
      )
    }
    return updated
  },
  confirmCompletion: async (bookingId) => {
    await delay(250, 500)
    let updated = null
    const now = new Date().toISOString()
    db.updateCollection('bookings', (list) =>
      list.map((bk) => {
        if (bk.id !== bookingId) return bk
        updated = {
          ...bk,
          status: BOOKING_STATUSES.CLOSED,
          events: [
            ...(bk.events || []),
            {
              status: BOOKING_STATUSES.CLOSED,
              timestamp: now,
              actor: 'Customer',
              note: 'Customer confirmed service completion',
            },
          ],
        }
        return updated
      })
    )
    if (!updated) throw new Error('Booking not found')

    db.updateCollection('requests', (list) =>
      list.map((req) => (req.id === updated.requestId ? { ...req, status: BOOKING_STATUSES.CLOSED } : req))
    )
    // Mark any pending payment as paid on completion confirmation
    db.updateCollection('payments', (list) =>
      list.map((p) => (p.bookingId === bookingId && p.status === 'pending' ? { ...p, status: 'paid', date: now.slice(0, 10) } : p))
    )
    return updated
  },
}

export const reviewService = {
  getByCustomer: async (customerId) => {
    await delay()
    return db.getCollection('reviews').filter((r) => r.customerId === customerId)
  },
  getByProvider: async (providerId) => {
    await delay()
    return db.getCollection('reviews').filter((r) => r.providerId === providerId)
  },
  create: async (data) => {
    await delay(250, 500)
    const reviews = db.getCollection('reviews')
    if (data.bookingId && reviews.some((r) => r.bookingId === data.bookingId && r.customerId === data.customerId)) {
      throw new Error('You have already reviewed this booking.')
    }
    const rv = {
      id: `rv-${Date.now()}`,
      createdAt: new Date().toISOString(),
      tags: [],
      ...data,
    }
    const nextReviews = [rv, ...reviews]
    db.setCollection('reviews', nextReviews)

    // Recalculate provider rating & reviewCount
    if (data.providerId) {
      const providerReviews = nextReviews.filter((r) => r.providerId === data.providerId)
      const avg =
        providerReviews.length > 0
          ? Math.round((providerReviews.reduce((s, r) => s + Number(r.rating), 0) / providerReviews.length) * 10) / 10
          : 0
      db.updateCollection('providers', (list) =>
        list.map((p) =>
          p.id === data.providerId
            ? { ...p, rating: avg || p.rating, reviewCount: Math.max(p.reviewCount || 0, providerReviews.length) }
            : p
        )
      )
    }
    return rv
  },
}

export const addressService = {
  getAll: async (customerId) => {
    await delay()
    return db.getCollection('addresses').filter((a) => a.customerId === customerId)
  },
  create: async (data) => {
    await delay(250, 500)
    const addr = { id: `addr-${Date.now()}`, ...data }
    db.updateCollection('addresses', (list) => {
      const base = addr.isDefault ? list.map((a) => (a.customerId === addr.customerId ? { ...a, isDefault: false } : a)) : list
      return [addr, ...base]
    })
    return addr
  },
  delete: async (id) => {
    await delay(200, 400)
    db.updateCollection('addresses', (list) => list.filter((a) => a.id !== id))
  },
}

export const paymentService = {
  getByCustomer: async (customerId) => {
    await delay()
    const bkIds = db.getCollection('bookings').filter((b) => b.customerId === customerId).map((b) => b.id)
    return db.getCollection('payments').filter((p) => bkIds.includes(p.bookingId))
  },
  getByProvider: async (providerId) => {
    await delay()
    const bookings = db.getCollection('bookings').filter((b) => b.providerId === providerId)
    const rates = db.getCollection('commissionRates')
    const bkMap = new Map(bookings.map((b) => [b.id, b]))
    return db
      .getCollection('payments')
      .filter((p) => bkMap.has(p.bookingId))
      .map((p) => {
        const bk = bkMap.get(p.bookingId)
        const rateObj = rates.find((r) => r.id === bk?.categoryId)
        const commissionPct = rateObj ? rateObj.rate : 8
        const commissionAmount = Math.round((p.amount * commissionPct) / 100)
        return {
          ...p,
          commissionPct,
          commissionAmount,
          netSettlement: p.amount - commissionAmount,
          subService: bk?.subService,
        }
      })
  },
}

export const enquiryService = {
  getAll: async (providerId) => {
    await delay()
    const provider = db.getCollection('providers').find((p) => p.id === providerId)
    const providerCategories = provider?.categories || []
    const quotations = db.getCollection('quotations')
    return db
      .getCollection('requests')
      .filter((r) => providerCategories.includes(r.categoryId) && r.status !== BOOKING_STATUSES.CANCELLED)
      .map((r) => ({
        ...r,
        myQuotation: quotations.find((q) => q.requestId === r.id && q.providerId === providerId) || null,
      }))
  },
  submitQuotation: async (data) => {
    await delay(300, 600)
    const q = { id: `q-${Date.now()}`, submittedAt: new Date().toISOString(), ...data }
    db.updateCollection('quotations', (list) => [q, ...list])
    db.updateCollection('requests', (list) =>
      list.map((r) =>
        r.id === data.requestId
          ? {
              ...r,
              status: r.status === BOOKING_STATUSES.REQUEST_RECEIVED ? BOOKING_STATUSES.QUOTATION_SUBMITTED : r.status,
              quotations: [...(r.quotations || []), q.id],
            }
          : r
      )
    )
    const req = db.getCollection('requests').find((r) => r.id === data.requestId)
    if (req) {
      addNotification(
        req.customerId,
        'New quotation received',
        `A provider quoted ₹${data.price} for ${req.subService}.`,
        `/requests/${req.id}`
      )
    }
    return q
  },
}

export const customerService = {
  getAll: async () => {
    await delay()
    return db.getCollection('customers')
  },
  updateStatus: async (id, status, actor = 'Admin User') => {
    await delay(250, 450)
    let updated = null
    db.updateCollection('customers', (list) =>
      list.map((c) => {
        if (c.id !== id) return c
        updated = { ...c, status }
        return updated
      })
    )
    addAuditLog(actor, `Customer ${status}`, updated?.name || id)
    return updated
  },
}

export const disputeService = {
  getAll: async () => {
    await delay()
    return db.getCollection('disputes')
  },
  resolve: async (id, resolutionNote = '', actor = 'Admin User') => {
    await delay(250, 500)
    let updated = null
    db.updateCollection('disputes', (list) =>
      list.map((d) => {
        if (d.id !== id) return d
        updated = {
          ...d,
          status: DISPUTE_STATUSES.RESOLVED,
          resolutionNote,
          messages: [
            ...(d.messages || []),
            {
              id: `m-${Date.now()}`,
              sender: 'Admin',
              text: resolutionNote || 'Dispute marked as resolved.',
              timestamp: new Date().toISOString(),
            },
          ],
        }
        return updated
      })
    )
    addAuditLog(actor, 'Resolved dispute', id, resolutionNote)
    return updated
  },
  addMessage: async (id, sender, text) => {
    await delay(200, 400)
    let updated = null
    db.updateCollection('disputes', (list) =>
      list.map((d) => {
        if (d.id !== id) return d
        updated = {
          ...d,
          messages: [
            ...(d.messages || []),
            { id: `m-${Date.now()}`, sender, text, timestamp: new Date().toISOString() },
          ],
        }
        return updated
      })
    )
    return updated
  },
}

export const commissionService = {
  getRates: async () => {
    await delay()
    return db.getCollection('commissionRates')
  },
  saveRates: async (rates, actor = 'Admin User') => {
    await delay(250, 500)
    db.setCollection('commissionRates', rates)
    addAuditLog(actor, 'Updated commission rates', 'All Categories', `${rates.length} categories saved`)
    return rates
  },
}

export const notificationService = {
  getByUser: async (userId) => {
    await delay(150, 300)
    return db.getCollection('notifications').filter((n) => n.userId === userId)
  },
  markRead: async (id) => {
    await delay(100, 200)
    db.updateCollection('notifications', (list) =>
      list.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  },
  markAllRead: async (userId) => {
    await delay(150, 250)
    db.updateCollection('notifications', (list) =>
      list.map((n) => (n.userId === userId ? { ...n, read: true } : n))
    )
  },
}

export const supportService = {
  getTickets: async (userId) => {
    await delay()
    const all = db.getCollection('supportTickets')
    return userId ? all.filter((t) => t.userId === userId) : all
  },
  createTicket: async (data) => {
    await delay(250, 500)
    const ticket = {
      id: `tkt-${Date.now()}`,
      status: 'open',
      createdAt: new Date().toISOString(),
      ...data,
    }
    db.updateCollection('supportTickets', (list) => [ticket, ...list])
    return ticket
  },
}

export const adminService = {
  getAllProviders: async () => {
    await delay()
    return db.getCollection('providers')
  },
  getAllBookings: async () => {
    await delay()
    return db.getCollection('bookings')
  },
  getAuditLogs: async () => {
    await delay()
    return db.getCollection('auditLogs')
  },
  updateProviderStatus: async (id, status, reason = '', actor = 'Admin User') => {
    await delay(250, 500)
    let targetName = id
    db.updateCollection('providers', (list) =>
      list.map((p) => {
        if (p.id !== id) return p
        targetName = p.name
        return {
          ...p,
          verificationStatus: status,
          statusReason: reason,
          documents: (p.documents || []).map((doc) => ({
            ...doc,
            status: status === VERIFICATION_STATUSES.VERIFIED ? 'verified' : status === VERIFICATION_STATUSES.REJECTED ? 'rejected' : doc.status,
          })),
        }
      })
    )
    addAuditLog(actor, `Provider ${status}`, targetName, reason)
    return { id, verificationStatus: status, statusReason: reason }
  },
  toggleSponsored: async (id, sponsored, actor = 'Admin User') => {
    await delay(200, 400)
    let targetName = id
    db.updateCollection('providers', (list) =>
      list.map((p) => {
        if (p.id !== id) return p
        targetName = p.name
        return { ...p, sponsored }
      })
    )
    addAuditLog(actor, sponsored ? 'Enabled sponsored listing' : 'Disabled sponsored listing', targetName)
    return { id, sponsored }
  },
  getStats: async () => {
    await delay()
    const providers = db.getCollection('providers')
    const customers = db.getCollection('customers')
    const bookings = db.getCollection('bookings')
    const payments = db.getCollection('payments')
    return {
      totalProviders: providers.length,
      verifiedProviders: providers.filter((p) => p.verificationStatus === VERIFICATION_STATUSES.VERIFIED).length,
      totalCustomers: customers.length,
      totalBookings: bookings.length,
      totalRevenue: payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0),
      monthlyData: [
        { month: 'Jan', bookings: 12, revenue: 48000 },
        { month: 'Feb', bookings: 18, revenue: 72000 },
        { month: 'Mar', bookings: 24, revenue: 96000 },
        { month: 'Apr', bookings: 31, revenue: 124000 },
        { month: 'May', bookings: 28, revenue: 112000 },
        { month: 'Jun', bookings: 35, revenue: 140000 },
      ],
    }
  },
}
