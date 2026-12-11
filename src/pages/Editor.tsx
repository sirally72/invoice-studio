import { useCallback } from 'react'
import { Link } from 'wouter'
import type { Client, InvoiceConfig, LineItem } from '@/types'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { formatCurrency, computeTotals, validateConfig, computeLineAmount } from '@/utils/invoice'

interface EditorProps {
  config: InvoiceConfig
  onConfigChange: (config: InvoiceConfig) => void
}

export default function EditorPage({ config, onConfigChange }: EditorProps) {
  const { subtotal, tax, discount, total } = computeTotals(config)
  const errors = validateConfig(config)

  const sync = useCallback((next: Partial<InvoiceConfig>) => {
    onConfigChange({ ...config, ...next })
  }, [config, onConfigChange])

  const updateItems = useCallback((items: LineItem[]) => {
    sync({ items })
  }, [sync])

  const handleAddItem = useCallback(() => {
    const next: LineItem = { id: `item-${Date.now()}`, description: '', quantity: 1, rate: 0 }
    updateItems([...config.items, next])
  }, [config.items, updateItems])

  const handleRemoveItem = useCallback((id: string) => {
    updateItems(config.items.filter((item) => item.id !== id))
  }, [config.items, updateItems])

  const handleUpdateItem = useCallback(
    (id: string, field: keyof LineItem, value: string | number) => {
      updateItems(
        config.items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
      )
    },
    [updateItems],
  )

  const handleClientChange = useCallback((field: keyof Client, value: string) => {
    sync({ client: { ...config.client, [field]: value } })
  }, [config.client, sync])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-token-text">Invoice Editor</h1>
        <p className="text-token-text-secondary mt-1">
          Build your invoice interactively. Add line items, set tax and discount, then preview or export.
        </p>
      </div>

      {errors.length > 0 && (
        <div className="p-4 rounded-lg bg-token-danger/10 border border-token-danger/30">
          <h4 className="text-sm font-semibold text-token-danger mb-2">
            Please fix the following before exporting:
          </h4>
          <ul className="text-sm text-token-danger list-disc list-inside space-y-1">
            {errors.map((error) => (
              <li key={error.field}>{error.message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="token-card">
        <h3 className="text-sm font-semibold text-token-text mb-4">Invoice Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Invoice Number"
            value={config.invoiceNumber}
            onChange={(e) => sync({ invoiceNumber: e.target.value })}
            placeholder="INV-0001"
          />
          <Input
            label="Invoice Date"
            type="date"
            value={config.invoiceDate}
            onChange={(e) => sync({ invoiceDate: e.target.value })}
          />
          <Input
            label="Due Date"
            type="date"
            value={config.dueDate}
            onChange={(e) => sync({ dueDate: e.target.value })}
          />
        </div>
      </div>

      <div className="token-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-token-text">Client Details</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Client Name"
            value={config.client.name}
            onChange={(e) => handleClientChange('name', e.target.value)}
            placeholder="Acme Corporation"
          />
          <Input
            label="Client Email"
            type="email"
            value={config.client.email}
            onChange={(e) => handleClientChange('email', e.target.value)}
            placeholder="billing@acme.example"
          />
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-token-text mb-1.5">
              Client Address
            </label>
            <textarea
              value={config.client.address}
              onChange={(e) => handleClientChange('address', e.target.value)}
              className="input-field w-full min-h-[96px]"
              placeholder="123 Business Road\nCity, State ZIP"
            />
          </div>
        </div>
      </div>

      <div className="token-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-token-text">Line Items</h3>
          <Button onClick={handleAddItem} variant="primary" size="sm">
            Add Item
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-token-border">
                <th className="pb-3 text-xs font-semibold text-token-text-secondary uppercase">Description</th>
                <th className="pb-3 text-xs font-semibold text-token-text-secondary uppercase text-center">Qty</th>
                <th className="pb-3 text-xs font-semibold text-token-text-secondary uppercase text-right">Rate</th>
                <th className="pb-3 text-xs font-semibold text-token-text-secondary uppercase text-right">Amount</th>
                <th className="pb-3 text-xs font-semibold text-token-text-secondary uppercase text-center"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-token-border">
              {config.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-token-text-secondary">
                    No line items. Add one to get started.
                  </td>
                </tr>
              ) : (
                config.items.map((item) => (
                  <tr key={item.id} className="group">
                    <td className="py-3">
                      <Input
                        label=""
                        value={item.description}
                        onChange={(e) =>
                          handleUpdateItem(item.id, 'description', e.target.value)
                        }
                        placeholder="Service or product description"
                        className="text-sm p-0 border-transparent focus:ring-0 shadow-none"
                      />
                    </td>
                    <td className="py-3">
                      <Input
                        label=""
                        value={String(item.quantity)}
                        onChange={(e) => {
                          const parsed = Number(e.target.value)
                          handleUpdateItem(item.id, 'quantity', Number.isFinite(parsed) ? parsed : 0)
                        }}
                        type="number"
                        min="1"
                        className="text-sm w-20 p-0 border-transparent focus:ring-0 shadow-none text-center"
                      />
                    </td>
                    <td className="py-3">
                      <Input
                        label=""
                        value={String(item.rate)}
                        onChange={(e) => {
                          const parsed = Number(e.target.value)
                          handleUpdateItem(item.id, 'rate', Number.isFinite(parsed) ? parsed : 0)
                        }}
                        type="number"
                        min="0"
                        step="0.01"
                        className="text-sm w-24 p-0 border-transparent focus:ring-0 shadow-none text-right"
                      />
                    </td>
                    <td className="py-3 text-right">
                      {formatCurrency(computeLineAmount(item))}
                    </td>
                    <td className="py-3 text-center">
                      <Button
                        onClick={() => handleRemoveItem(item.id)}
                        variant="danger"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="token-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-token-text">Rates &amp; Notes</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Tax Rate (%)"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={String(config.taxRate)}
            onChange={(e) => {
              const parsed = Number(e.target.value)
              sync({ taxRate: Number.isFinite(parsed) ? parsed : 0 })
            }}
            placeholder="0"
          />
          <Input
            label="Discount Rate (%)"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={String(config.discountRate)}
            onChange={(e) => {
              const parsed = Number(e.target.value)
              sync({ discountRate: Number.isFinite(parsed) ? parsed : 0 })
            }}
            placeholder="0"
          />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-token-text mb-1.5">Notes</label>
          <textarea
            value={config.notes}
            onChange={(e) => sync({ notes: e.target.value })}
            className="input-field w-full min-h-[96px]"
            placeholder="Payment terms, thank-you message, etc."
          />
        </div>
      </div>

      <div className="token-card">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-2">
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
              <div className="flex justify-between text-sm">
                <span className="text-token-text-secondary text-token-danger">
                  Discount ({config.discountRate}%)
                </span>
                <span className="text-token-danger">-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-token-text border-t pt-2">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
          <div className="flex gap-3 sm:flex-nowrap">
            <Link
              href="/preview"
              className="btn-primary px-5 py-2.5 text-sm text-center"
            >
              Preview Invoice
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
