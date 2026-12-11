import { useState } from 'react'
import { Link, useLocation } from 'wouter'
import { useTheme } from './ThemeProvider'

const navItems = [
  { path: '/', label: 'Editor' },
  { path: '/preview', label: 'Preview' },
  { path: '/export', label: 'Export' },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [location] = useLocation()

  const isActive = (path: string) => location === path || (path !== '/' && location.startsWith(path))

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-token-border bg-token-surface/80 backdrop-blur sticky top-0 z-20">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-token-accent flex items-center justify-center text-white text-sm font-bold">
              I
            </div>
            <span className="font-serif text-xl font-bold tracking-tight">Invoice Studio</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() =>
                setTheme(theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system')
              }
              aria-label="Toggle theme"
              className="btn-secondary text-sm p-2"
            >
              {resolvedTheme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <nav className="hidden w-64 border-r border-token-border bg-token-surface flex-col flex-shrink-0 xl:flex">
          <div className="p-6">
            <p className="text-xs font-semibold text-token-text-secondary uppercase tracking-wider mb-6">
              Builder
            </p>
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    className={[
                      'block px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                      isActive(item.path)
                        ? 'bg-token-accent text-white'
                        : 'text-token-text-secondary hover:text-token-text hover:bg-token-surface-hover',
                    ].join(' ')}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {isMenuOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
        )}

        <main className="flex-1 overflow-y-auto p-6 md:p-8 xl:ml-64">
          <div className="xl:hidden flex items-center justify-between mb-6">
            <button
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              className="btn-secondary p-2"
            >
              ≡
            </button>
            <button
              onClick={() =>
                setTheme(theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system')
              }
              aria-label="Toggle theme"
              className="btn-secondary p-2"
            >
              {resolvedTheme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>

          {children}
        </main>
      </div>
    </div>
  )
}
