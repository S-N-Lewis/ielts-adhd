'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: 'Home', icon: '⚡' },
  { href: '/write', label: 'Write', icon: '✍️' },
  { href: '/speak', label: 'Speak', icon: '🎤' },
  { href: '/listen', label: 'Listen', icon: '🎧' },
  { href: '/chunks', label: 'Chunks', icon: '🧩' },
  { href: '/progress', label: 'Progress', icon: '📊' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
]

export default function NavBar() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t" style={{ borderColor: '#1a1a2e', backgroundColor: '#0a0a14' }}>
      <div className="mx-auto flex max-w-lg items-center justify-between overflow-x-auto px-1 py-1.5 gap-0">
        {links.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className="flex shrink-0 flex-col items-center gap-0 rounded-xl px-2 py-1 transition-all min-w-0"
              style={{
                background: isActive ? 'rgba(255, 71, 87, 0.1)' : 'transparent',
              }}
            >
              <span className="text-base leading-none">{link.icon}</span>
              <span
                className="text-[9px] font-semibold leading-tight"
                style={{ color: isActive ? '#ff4757' : '#6b6b80' }}
              >
                {link.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
