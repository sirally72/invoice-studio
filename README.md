# Invoice Studio

Professional invoice generator for freelancers and small businesses. Build invoices interactively in the browser, preview them as a printable document, and export standalone HTML files to print, save, or send to clients.

## Features

- Invoice number, dates, and client details (name, email, address)
- Line-item table with descriptions, quantities, and rates — add or remove items anytime
- Live calculations: subtotal, tax, discount, and total
- Custom tax and discount rates (0–100%)
- Notes field for payment terms or thank-you messages
- Printable invoice preview with browser print-to-PDF
- Export invoice as a standalone HTML file (copy source or download `.html`)
- Light/dark/system theme toggle
- Responsive layout (mobile, tablet, desktop) with WCAG 2.1 contrast colors
- Form validation with inline error messages
- 24 automated tests covering calculations, validation, and export

## Getting Started

No build step is required to develop, but Node.js is needed to install dependencies and run checks.

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:5173)
npm run dev

# Run the test suite
npm test

# Type check
npx tsc -b

# Lint
npm run lint

# Production build
npm run build
```

Scripts:

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check then build to `dist/` |
| `npm test` | Run Vitest suite |
| `npm run lint` | Run oxlint |
| `npm run preview` | Preview the production build locally |

## Tech Stack

- React 19, TypeScript (strict mode)
- Vite, Tailwind CSS
- Vitest (jsdom), oxlint
- wouter for client-side routing

## Limitations

- Client-side only: invoices exist in the browser session; there is no backend, accounts, or saved-invoice history
- Export produces HTML, not PDF — use your browser's Print → Save as PDF from the Preview page
- Currency is USD only
- Date inputs use the browser's local date picker

## Security

No credentials, API keys, or secrets are used or stored. No external network requests are made. All input is validated and user content is escaped before rendering.

## License

MIT
