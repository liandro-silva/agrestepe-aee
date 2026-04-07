'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MapPin } from 'lucide-react'

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/metodologia', label: 'Metodologia' },
]

export function Nav() {
  const pathname = usePathname()

  return (
    <header style={{
      borderBottom: '0.5px solid var(--border)',
      padding: '0 32px',
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--surface)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 6,
          background: 'var(--accent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <MapPin size={14} color="#0c0c0c" strokeWidth={2.5} />
        </div>
        <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-0.02em' }}>
          Agreste <span style={{ color: 'var(--accent)' }}>PE</span>
        </span>
        <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)', marginLeft: 4 }}>
          · educação especial
        </span>
      </Link>

      <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {links.map(l => (
          <Link key={l.href} href={l.href} style={{
            fontSize: 13,
            fontWeight: 500,
            padding: '6px 14px',
            borderRadius: 8,
            color: pathname === l.href ? 'var(--text)' : 'var(--text2)',
            background: pathname === l.href ? 'var(--surface2)' : 'transparent',
            border: `0.5px solid ${pathname === l.href ? 'var(--border2)' : 'transparent'}`,
            transition: 'all 0.15s',
          }}>
            {l.label}
          </Link>
        ))}
        <span style={{
          fontSize: 10,
          fontFamily: 'var(--font-dm-mono)',
          color: 'var(--text3)',
          border: '0.5px solid var(--border)',
          padding: '3px 8px',
          borderRadius: 4,
          marginLeft: 8,
        }}>
          Censo INEP 2024
        </span>
      </nav>
    </header>
  )
}
