import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'TareasApp — Productividad Personal',
    template: '%s | TareasApp',
  },
  description: 'Gestiona tus tareas diarias y rutas de aprendizaje en un solo lugar.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" data-theme="night" className={inter.variable}>
      <body className="min-h-screen bg-base-100 antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'oklch(var(--b2))',
              color: 'oklch(var(--bc))',
              border: '1px solid oklch(var(--bc) / 0.1)',
              borderRadius: '12px',
              fontSize: '14px',
              padding: '12px 16px',
            },
          }}
        />
      </body>
    </html>
  )
}
