import type { Metadata } from 'next'
import './globals.css'
import { Nav } from '@/components/Nav'
import { Analytics } from '@vercel/analytics/next'

export const metadata: Metadata = {
  title: 'Agreste PE — Educação Especial',
  description: 'Mapeamento de mercado de escolas com AEE no Agreste pernambucano. Dados do Censo Escolar INEP.',
  openGraph: {
    title: 'Agreste PE — Educação Especial',
    description: 'Inteligência de mercado para educação especial no Agreste de Pernambuco',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@400;500;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Nav />
        <main>{children}</main>
        <Analytics />
      </body>
    </html>
  )
}
