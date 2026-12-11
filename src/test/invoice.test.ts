import { describe, it, expect } from 'vitest'
import type { InvoiceConfig, LineItem } from '@/types'
import {
  computeLineAmount,
  computeSubtotal,
  computeTax,
  computeDiscount,
  computeTotal,
  computeTotals,
  validateConfig,
  formatCurrency,
  generateInvoiceHtml,
  getDefaultConfig,
} from '@/utils/invoice'

const baseItem: LineItem = {
  id: 'item-1',
  description: 'Design work',
  quantity: 2,
  rate: 150,
}

const baseConfig: InvoiceConfig = {
  invoiceNumber: 'INV-0042',
  invoiceDate: '2026-01-10',
  dueDate: '2026-02-10',
  client: {
    name: 'Acme Corporation',
    email: 'billing@acme.example',
    address: '123 Business Road\nCity, State ZIP',
  },
  items: [baseItem],
  taxRate: 10,
  discountRate: 5,
  notes: 'Thank you for your business.',
}

describe('computeLineAmount', () => {
  it('multiplies quantity by rate', () => {
    expect(computeLineAmount({ ...baseItem, quantity: 3, rate: 100 })).toBe(300)
  })

  it('handles fractional rates', () => {
    expect(computeLineAmount({ ...baseItem, quantity: 1, rate: 19.995 })).toBe(20)
  })
})

describe('computeSubtotal', () => {
  it('sums all line amounts', () => {
    expect(
      computeSubtotal([
        { ...baseItem, quantity: 1, rate: 100 },
        { ...baseItem, id: 'item-2', quantity: 2, rate: 50 },
      ]),
    ).toBe(200)
  })

  it('returns zero for no items', () => {
    expect(computeSubtotal([])).toBe(0)
  })
})

describe('computeTax', () => {
  it('applies percentage to subtotal', () => {
    expect(computeTax(1000, 10)).toBe(100)
    expect(computeTax(1000, 8.5)).toBe(85)
  })

  it('returns zero for zero rate', () => {
    expect(computeTax(1000, 0)).toBe(0)
  })
})

describe('computeDiscount', () => {
  it('applies percentage to subtotal', () => {
    expect(computeDiscount(1000, 5)).toBe(50)
  })

  it('returns zero for zero rate', () => {
    expect(computeDiscount(1000, 0)).toBe(0)
  })
})

describe('computeTotal', () => {
  it('combines subtotal, tax and discount', () => {
    expect(computeTotal(1000, 100, 50)).toBe(1050)
  })

  it('never goes below zero', () => {
    expect(computeTotal(10, 0, 100)).toBe(0)
  })
})

describe('computeTotals', () => {
  it('computes the full totals object', () => {
    const totals = computeTotals(baseConfig)
    expect(totals.subtotal).toBe(300)
    expect(totals.tax).toBe(30)
    expect(totals.discount).toBe(15)
    expect(totals.total).toBe(315)
  })
})

describe('validateConfig', () => {
  it('accepts a complete valid config', () => {
    expect(validateConfig(baseConfig)).toEqual([])
  })

  it('requires an invoice number', () => {
    const errors = validateConfig({ ...baseConfig, invoiceNumber: '   ' })
    expect(errors.some((e) => e.field === 'invoiceNumber')).toBe(true)
  })

  it('requires invoice and due dates', () => {
    const noDates = validateConfig({
      ...baseConfig,
      invoiceDate: '',
      dueDate: '',
    })
    expect(noDates.some((e) => e.field === 'invoiceDate')).toBe(true)
    expect(noDates.some((e) => e.field === 'dueDate')).toBe(true)
  })

  it('rejects a due date before the invoice date', () => {
    const errors = validateConfig({
      ...baseConfig,
      invoiceDate: '2026-02-10',
      dueDate: '2026-01-10',
    })
    expect(errors.some((e) => e.field === 'dueDate')).toBe(true)
  })

  it('requires client name and email', () => {
    const errors = validateConfig({
      ...baseConfig,
      client: { ...baseConfig.client, name: '', email: '' },
    })
    expect(errors.some((e) => e.field === 'client.name')).toBe(true)
    expect(errors.some((e) => e.field === 'client.email')).toBe(true)
  })

  it('rejects invalid email addresses', () => {
    const errors = validateConfig({
      ...baseConfig,
      client: { ...baseConfig.client, email: 'not-an-email' },
    })
    expect(errors.some((e) => e.field === 'client.email')).toBe(true)
  })

  it('requires at least one line item', () => {
    const errors = validateConfig({ ...baseConfig, items: [] })
    expect(errors.some((e) => e.field === 'items')).toBe(true)
  })

  it('validates each line item', () => {
    const errors = validateConfig({
      ...baseConfig,
      items: [{ ...baseItem, id: 'item-2', description: '', quantity: 0, rate: -10 }],
    })
    expect(errors.some((e) => e.field === "items[0].description")).toBe(true)
    expect(errors.some((e) => e.field === "items[0].quantity")).toBe(true)
    expect(errors.some((e) => e.field === "items[0].rate")).toBe(true)
  })

  it('constrains tax and discount to 0-100 percent', () => {
    const highTax = validateConfig({ ...baseConfig, taxRate: 101 })
    expect(highTax.some((e) => e.field === 'taxRate')).toBe(true)
    const highDisc = validateConfig({ ...baseConfig, discountRate: 150 })
    expect(highDisc.some((e) => e.field === 'discountRate')).toBe(true)
  })
})

describe('formatCurrency', () => {
  it('formats as USD currency', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50')
    expect(formatCurrency(0)).toBe('$0.00')
  })
})

describe('generateInvoiceHtml', () => {
  it('renders a complete invoice document', () => {
    const html = generateInvoiceHtml(baseConfig)
    expect(html).toContain('INVOICE STUDIO')
    expect(html).toContain('INV-0042')
    expect(html).toContain('Acme Corporation')
    expect(html).toContain('$315.00')
    expect(html).toContain('Design work')
  })

  it('escapes unsafe HTML in user input', () => {
    const html = generateInvoiceHtml({
      ...baseConfig,
      client: { ...baseConfig.client, name: '<script>alert(1)</script>' },
    })
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>')
  })
})

describe('getDefaultConfig', () => {
  it('returns a usable default config', () => {
    const config = getDefaultConfig()
    expect(config.invoiceNumber).toBe('INV-0001')
    expect(config.items).toHaveLength(1)
    expect(config.items[0].quantity).toBe(1)
    expect(config.items[0].rate).toBe(0)
    expect(config.taxRate).toBe(0)
    expect(config.discountRate).toBe(0)
    expect(typeof config.items[0].id).toBe('string')
  })
})
