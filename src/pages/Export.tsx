import { useState } from 'react'
import { Link } from 'wouter'
import type { InvoiceConfig } from '@/types'
import { generateInvoiceHtml } from '@/utils/invoice'
import { Button } from '@/components/Button'
import { CopyButton } from '@/components/CopyButton'

interface ExportProps {
  config: InvoiceConfig
}

export default function ExportPage({ config }: ExportProps) {
  const [copied, setCopied] = useState(false)
  const html = generateInvoiceHtml(config)

  const handleDownload = () => {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(config.invoiceNumber || 'invoice')
      .toLowerCase()
      .replace(/\s+/g, '-')}.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-token-text">Export Invoice</h1>
        <p className="text-token-text-secondary mt-1">
          Save your invoice as a standalone HTML file for printing or sharing with your client.
        </p>
      </div>

      <div className="token-card max-w-4xl">
        <div className="flex flex-wrap gap-3">
          <CopyButton
            text={html}
            onCopy={() => setCopied(true)}
            label={copied ? 'Copied!' : 'Copy HTML'}
          />
          <Button onClick={handleDownload} variant="primary">
            Download .html
          </Button>
          <Button onClick={() => window.print()} variant="secondary">
            Print
          </Button>
        </div>
        {copied && (
          <p className="mt-3 text-xs text-token-success">✓ Copied to clipboard!</p>
        )}
      </div>

      <div className="token-card max-w-4xl">
        <h3 className="text-sm font-semibold text-token-text mb-4">Invoice HTML Source</h3>
        <div className="relative">
          <textarea
            value={html}
            readOnly
            className="input-field w-full min-h-[400px] font-mono text-xs p-4"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Link href="/" className="btn-secondary px-5 py-2.5 text-sm">
          Back to Editor
        </Link>
      </div>
    </div>
  )
}
