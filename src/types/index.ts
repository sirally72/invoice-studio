export interface LineItem {
  id: string
  description: string
  quantity: number
  rate: number
}

export interface Client {
  name: string
  email: string
  address: string
}

export interface InvoiceConfig {
  invoiceNumber: string
  invoiceDate: string
  dueDate: string
  client: Client
  items: LineItem[]
  taxRate: number      // percent, e.g. 8 for 8%
  discountRate: number // percent, e.g. 10 for 10%
  notes: string
}

export interface PageView {
  view: 'editor' | 'preview' | 'export'
}

export const DEFAULT_CLIENT: Client = {
  name: '',
  email: '',
  address: '',
}

export const DEFAULT_ITEM: LineItem = {
  id: '',
  description: '',
  quantity: 1,
  rate: 0,
}

export const DEFAULT_CONFIG: InvoiceConfig = {
  invoiceNumber: 'INV-0001',
  invoiceDate: '',
  dueDate: '',
  client: { ...DEFAULT_CLIENT },
  items: [{ ...DEFAULT_ITEM, id: crypto.randomUUID() }],
  taxRate: 0,
  discountRate: 0,
  notes: '',
}

export const CURRENCY_SYMBOL = '$'

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}
