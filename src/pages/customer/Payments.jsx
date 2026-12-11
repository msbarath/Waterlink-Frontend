import { useState } from 'react'
import { FileText, Printer } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { paymentService } from '@/services'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import PageHeader from '@/components/ui/PageHeader'
import { BrandMark } from '@/components/ui/BrandMark'
import { formatCurrency, formatDate } from '@/utils'

export default function Payments() {
  useDocumentTitle('Payments & Invoices')
  const { user } = useAuth()
  const [invoice, setInvoice] = useState(null)

  const { data: payments = [], loading, error, refetch } = useAsync(
    () => paymentService.getByCustomer(user.id),
    [user.id]
  )

  const columns = [
    { key: 'bookingId', label: 'Booking ID', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (v) => formatDate(v) },
    { key: 'method', label: 'Method' },
    { key: 'amount', label: 'Amount', sortable: true, render: (v) => <span className="tabular-nums font-medium">{formatCurrency(v)}</span> },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge label={v === 'paid' ? 'Paid' : 'Pending'} color={v === 'paid' ? 'green' : 'amber'} />,
    },
    {
      key: 'id',
      label: 'Invoice',
      render: (_, row) => (
        <Button size="sm" variant="outline" leftIcon={FileText} onClick={() => setInvoice(row)}>
          Invoice
        </Button>
      ),
    },
  ]

  const total = (payments || []).filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Payments & Invoices"
        description="Your payment history and GST-ready invoices across all bookings."
        actions={
          <div className="text-right px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="text-xs text-[var(--muted)]">Total Paid</div>
            <div className="text-lg font-bold text-[var(--text)] tabular-nums">{formatCurrency(total)}</div>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={payments || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['bookingId', 'method']}
        exportable
        exportFilename="waterlink-payments.csv"
        emptyTitle="No payments yet"
      />

      <Modal
        open={Boolean(invoice)}
        onClose={() => setInvoice(null)}
        title={`Invoice #INV-${invoice?.id?.toUpperCase()}`}
        size="md"
        footer={
          <Button leftIcon={Printer} onClick={() => window.print()} className="no-print">
            Print Invoice
          </Button>
        }
      >
        {invoice && (
          <div className="space-y-5 text-sm">
            <div className="flex items-start justify-between pb-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-2.5">
                <BrandMark size={28} />
                <div>
                  <p className="font-bold text-[var(--text)]">WaterLink Technologies Pvt. Ltd.</p>
                  <p className="text-xs text-[var(--muted)]">GSTIN: 29AAACW1234F1Z5 • Bengaluru</p>
                </div>
              </div>
              <Badge label={invoice.status === 'paid' ? 'PAID' : 'PENDING'} color={invoice.status === 'paid' ? 'green' : 'amber'} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[var(--muted)] block">Billed To</span>
                <strong className="text-[var(--text)]">{user.name}</strong>
              </div>
              <div className="text-right">
                <span className="text-[var(--muted)] block">Invoice Date</span>
                <strong className="text-[var(--text)]">{formatDate(invoice.date)}</strong>
              </div>
              <div>
                <span className="text-[var(--muted)] block">Booking Reference</span>
                <strong className="text-[var(--text)]">{invoice.bookingId}</strong>
              </div>
              <div className="text-right">
                <span className="text-[var(--muted)] block">Payment Method</span>
                <strong className="text-[var(--text)]">{invoice.method}</strong>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Service Subtotal</span>
                <span className="tabular-nums">{formatCurrency(Math.round(invoice.amount / 1.18))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">GST (18%)</span>
                <span className="tabular-nums">{formatCurrency(invoice.amount - Math.round(invoice.amount / 1.18))}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--border)] font-bold text-base">
                <span>Total Amount</span>
                <span className="tabular-nums">{formatCurrency(invoice.amount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
