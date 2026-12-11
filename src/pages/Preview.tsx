import { useCallback } from 'react'
import { Link } from 'wouter'
import type { InvoiceConfig } from '@/types'
import { Button } from '@/components/Button'
import {
  formatCurrency,
  computeTotals,
  computeLineAmount,
  formatDate,
} from '@/utils/invoice'

interface PreviewProps {
  config: InvoiceConfig
}

export default function PreviewPage({ config }: PreviewProps) {
  const { subtotal, tax, discount, total } = computeTotals(config)

  const handlePrint = useCallback(() => {
    window.print()
  }, [])

  const renderAddressLines = (address: string) =>
    address
      .split('\n')
      .filter((line) => line.length > 0)
      .map((line, index) => (
        <div key={index} className="text-sm text-token-text-secondary">
          {line}
        </div>
      ))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-token-text">Preview Invoice</h1>
        <p className="text-token-text-secondary mt-1">
          Review how your invoice will look when printed or saved as PDF.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 no-print">
        <Button onClick={handlePrint} variant="primary">
          Print Invoice
        </Button>
        <Link href="/export" className="btn-secondary px-5 py-2.5 text-sm">
          Export &rarr;
        </Link>
        <Link href="/" className="btn-secondary px-5 py-2.5 text-sm">
          Back to Editor
        </Link>
      </div>

      <div className="max-w-4xl">
        <div className="token-card p-0">
          <div className="invoice-preview p-8 md:p-12">
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="text-2xl font-bold text-token-accent tracking-tight">
                  INVOICE STUDIO
                </div>
                <div className="text-xs uppercase tracking-wider text-token-text-secondary font-semibold">
                  Invoice {config.invoiceNumber || '—'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold">
                  {config.invoiceNumber || 'INV-0000'}
                </div>
                <div className="text-sm text-token-text-secondary">
                  <span className="font-semibold">Invoice Date:</span>{' '}
                  {formatDate(config.invoiceDate)}
                </div>
                <div className="text-sm text-token-text-secondary">
                  <span className="font-semibold">Due Date:</span>{' '}
                  {formatDate(config.dueDate)}
                </div>
              </div>
            </div>

            <div className="flex gap-8 mb-8">
              <div className="flex-1">
                <div className="text-xs uppercase tracking-wider text-token-text-secondary font-semibold mb-2">
                  From
                </div>
                <div className="font-semibold">Invoice Studio</div>
                <div className="text-sm text-token-text-secondary">
                  Professional Invoicing
                </div>
              </div>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-wider text-token-text-secondary font-semibold mb-2">
                  Bill To
                </div>
                <div className="font-semibold">
                  {config.client.name || 'Client Name'}
                </div>
                {config.client.email && (
                  <div className="text-sm text-token-text-secondary">
                    {config.client.email}
                  </div>
                )}
                {config.client.address && renderAddressLines(config.client.address)}
              </div>
            </div>

            <table className="w-full text-left border-collapse mb-8">
              <thead>
                <tr>
                  <th className="pb-3 text-left text-xs font-semibold text-token-text-secondary uppercase">
                    Description
                  </th>
                  <th className="pb-3 text-center text-xs font-semibold text-token-text-secondary uppercase">
                    Qty
                  </th>
                  <th className="pb-3 text-right text-xs font-semibold text-token-text-secondary uppercase">
                    Rate
                  </th>
                  <th className="pb-3 text-right text-xs font-semibold text-token-text-secondary uppercase">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {config.items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-token-border/50 last:border-0"
                  >
                    <td className="py-3 text-token-text">
                      {item.description || '—'}
                    </td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right">{formatCurrency(item.rate)}</td>
                    <td className="py-3 text-right">
                      {formatCurrency(computeLineAmount(item))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-token-text-secondary">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {config.taxRate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-token-text-secondary">Tax ({config.taxRate}%)</span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                )}
                {config.discountRate > 0 && (
                  <div className="flex justify-between text-sm text-token-danger">
                    <span className="text-token-text-secondary">
                      Discount ({config.discountRate}%)
                    </span>
                    <span>-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-token-text border-t border-token-border pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>

            {config.notes.trim() && (
              <div className="mt-8 p-4 rounded-lg bg-token-surface-hover border border-token-border">
                <div className="text-xs uppercase tracking-wider text-token-text-secondary font-semibold mb-2">
                  Notes
                </div>
                <div className="text-sm text-token-text" style={{ whiteSpace: 'pre-wrap' }}>
                  {config.notes}
                </div>
              </div>
            )}
          </div>
          <div className="px-8 py-4 text-center border-t border-token-border no-print">
            <p className="text-xs text-token-text-secondary">
              Preview mode &bull; use Print above to save as PDF
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
