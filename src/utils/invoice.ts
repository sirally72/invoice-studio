import type { InvoiceConfig, LineItem } from '@/types'
import { formatCurrency } from '@/types'

export const computeLineAmount = (item: LineItem): number => {
  return Math.round((item.quantity * item.rate) * 100) / 100
}

export const computeSubtotal = (items: LineItem[]): number => {
  return Math.round(items.reduce((sum, item) => sum + computeLineAmount(item), 0) * 100) / 100
}

export const computeTax = (subtotal: number, taxRate: number): number => {
  return Math.round((subtotal * (taxRate / 100)) * 100) / 100
}

export const computeDiscount = (subtotal: number, discountRate: number): number => {
  return Math.round((subtotal * (discountRate / 100)) * 100) / 100
}

export const computeTotal = (subtotal: number, tax: number, discount: number): number => {
  return Math.max(0, Math.round((subtotal + tax - discount) * 100) / 100)
}

export interface InvoiceTotals {
  subtotal: number
  tax: number
  discount: number
  total: number
}

export const computeTotals = (config: InvoiceConfig): InvoiceTotals => {
  const subtotal = computeSubtotal(config.items)
  const tax = computeTax(subtotal, config.taxRate)
  const discount = computeDiscount(subtotal, config.discountRate)
  const total = computeTotal(subtotal, tax, discount)
  return { subtotal, tax, discount, total }
}

export interface ValidationError {
  field: string
  message: string
}

export const validateConfig = (config: InvoiceConfig): ValidationError[] => {
  const errors: ValidationError[] = []

  if (!config.invoiceNumber.trim()) {
    errors.push({ field: 'invoiceNumber', message: 'Invoice number is required.' })
  }

  if (!config.invoiceDate) {
    errors.push({ field: 'invoiceDate', message: 'Invoice date is required.' })
  }

  if (!config.dueDate) {
    errors.push({ field: 'dueDate', message: 'Due date is required.' })
  }

  if (config.dueDate && config.invoiceDate && config.dueDate < config.invoiceDate) {
    errors.push({ field: 'dueDate', message: 'Due date must be on or after the invoice date.' })
  }

  if (!config.client.name.trim()) {
    errors.push({ field: 'client.name', message: 'Client name is required.' })
  }

  if (!config.client.email.trim()) {
    errors.push({ field: 'client.email', message: 'Client email is required.' })
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.client.email)) {
    errors.push({ field: 'client.email', message: 'Please enter a valid email address.' })
  }

  if (config.items.length === 0) {
    errors.push({ field: 'items', message: 'Add at least one line item.' })
  }

  config.items.forEach((item, index) => {
    if (!item.description.trim()) {
      errors.push({ field: `items[${index}].description`, message: 'Line item description is required.' })
    }
    if (!item.quantity || item.quantity < 1) {
      errors.push({ field: `items[${index}].quantity`, message: 'Quantity must be at least 1.' })
    }
    if (item.rate < 0) {
      errors.push({ field: `items[${index}].rate`, message: 'Rate cannot be negative.' })
    }
  })

  if (config.taxRate < 0 || config.taxRate > 100) {
    errors.push({ field: 'taxRate', message: 'Tax rate must be between 0% and 100%.' })
  }

  if (config.discountRate < 0 || config.discountRate > 100) {
    errors.push({ field: 'discountRate', message: 'Discount rate must be between 0% and 100%.' })
  }

  return errors
}

export const generateInvoiceHtml = (config: InvoiceConfig): string => {
  const { subtotal, tax, discount, total } = computeTotals(config)
  const itemsHtml = config.items
    .map(
      (item) => `
      <tr>
        <td style="border-bottom:1px solid #cbd5e1;padding:8px 4px;text-align:left">${escapeHtml(item.description)}</td>
        <td style="border-bottom:1px solid #cbd5e1;padding:8px 4px;text-align:right">${item.quantity}</td>
        <td style="border-bottom:1px solid #cbd5e1;padding:8px 4px;text-align:right">${formatCurrency(item.rate)}</td>
        <td style="border-bottom:1px solid #cbd5e1;padding:8px 4px;text-align:right">${formatCurrency(computeLineAmount(item))}</td>
      </tr>
    `,
    )
    .join('')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Invoice ${escapeHtml(config.invoiceNumber)}</title>
<style>
  @page { margin: 18mm; }
  * { box-sizing: border-box; }
  body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.5; margin: 0; }
  .invoice { max-width: 800px; margin: 0 auto; padding: 24px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; border-bottom: 3px solid #1e3a8a; padding-bottom: 20px; }
  .brand { font-size: 28px; font-weight: 800; letter-spacing: -0.5px; color: #1e3a8a; }
  .doc-type { font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #64748b; margin-top: 6px; }
  .meta { display: flex; gap: 24px; margin-bottom: 32px; }
  .block { flex: 1; }
  .block h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin: 0 0 8px 0; font-weight: 700; }
  .block p { margin: 0 0 4px 0; font-size: 14px; color: #334155; }
  .block p.bold { font-weight: 600; color: #0f172a; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
  th { text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; padding: 10px 8px; border-bottom: 2px solid #1e3a8a; font-weight: 700; }
  td { padding: 10px 8px; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #334155; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .totals { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
  .totals-row { display: flex; justify-content: space-between; width: 320px; font-size: 14px; color: #334155; }
  .totals-row.total { font-size: 18px; font-weight: 800; color: #0f172a; border-top: 2px solid #1e3a8a; padding-top: 10px; margin-top: 6px; }
  .discount-row { color: #b91c1c; }
  .notes { margin-top: 32px; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; }
  .notes h3 { margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: 700; }
  .notes p { margin: 0; color: #475569; white-space: pre-wrap; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center; }
  @media print { body { background: #fff; } .no-print { display: none; } }
</style>
</head>
<body>
<div class="invoice">
  <div class="header">
    <div>
      <div class="brand">INVOICE STUDIO</div>
      <div class="doc-type">Invoice</div>
    </div>
    <div class="text-right">
      <div class="block p.bold" style="font-size:20px">${escapeHtml(config.invoiceNumber)}</div>
      <div class="block"><span class="bold">Invoice Date:</span> ${formatDate(config.invoiceDate)}</div>
      <div class="block"><span class="bold">Due Date:</span> ${formatDate(config.dueDate)}</div>
    </div>
  </div>

  <div class="meta">
    <div class="block">
      <h3>From</h3>
      <p class="bold">Invoice Studio</p>
      <p>Professional Invoicing</p>
    </div>
    <div class="block">
      <h3>Bill To</h3>
      <p class="bold">${escapeHtml(config.client.name)}</p>
      ${config.client.email ? `<p>${escapeHtml(config.client.email)}</p>` : ''}
      ${config.client.address ? `<p>${escapeHtml(config.client.address).replace(/\n/g, '<br>')}</p>` : ''}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th class="text-center">Qty</th>
        <th class="text-right">Rate</th>
        <th class="text-right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row"><span>Subtotal</span><span>${formatCurrency(subtotal)}</span></div>
    ${config.taxRate > 0 ? `<div class="totals-row">Tax (${config.taxRate}%)</span><span>${formatCurrency(tax)}</span></div>` : ''}
    ${config.discountRate > 0 ? `<div class="totals-row discount-row">Discount (${config.discountRate}%)</span><span>-${formatCurrency(discount)}</span></div>` : ''}
    <div class="totals-row total"><span>Total</span><span>${formatCurrency(total)}</span></div>
  </div>

  ${config.notes.trim() ? `
  <div class="notes">
    <h3>Notes</h3>
    <p>${escapeHtml(config.notes).replace(/\n/g, '<br>')}</p>
  </div>
  ` : ''}

  <div class="footer">
    Generated by Invoice Studio &bull; Thank you for your business.
  </div>
</div>
</body>
</html>`
}

export { formatCurrency } from '@/types'

const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export const formatDate = (value: string): string => {
  if (!value) return ''
  const d = new Date(value)
  if (isNaN(d.getTime())) return value
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export const getDefaultConfig = (): InvoiceConfig => ({
  invoiceNumber: 'INV-0001',
  invoiceDate: '',
  dueDate: '',
  client: { name: '', email: '', address: '' },
  items: [{ id: crypto.randomUUID(), description: '', quantity: 1, rate: 0 }],
  taxRate: 0,
  discountRate: 0,
  notes: '',
})
