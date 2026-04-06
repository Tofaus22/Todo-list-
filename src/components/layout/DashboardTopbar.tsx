'use client'

import type { User } from '@supabase/supabase-js'
import { useTransition } from 'react'
import { logout } from '@/lib/actions/auth'
import { usePathname } from 'next/navigation'

const pageTitles: Record<string, string> = {
  '/tasks': 'Mis Tareas',
  '/paths': 'Rutas de Aprendizaje',
}

export default function DashboardTopbar({ user }: { user: User }) {
  const [isPending, startTransition] = useTransition()
  const pathname = usePathname()

  const title =
    Object.entries(pageTitles).find(([key]) => pathname.startsWith(key))?.[1] ??
    'Dashboard'

  const initials = user.email?.slice(0, 2).toUpperCase() ?? 'U'

  function handleLogout() {
    startTransition(async () => {
      await logout()
    })
  }

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-base-100 border-b border-base-content/5 shrink-0">
      <div>
        <h1 className="text-lg font-bold text-base-content">{title}</h1>
        <p className="text-xs text-base-content/40">
          {new Date().toLocaleDateString('es-MX', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Avatar + email */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="avatar avatar-placeholder">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center">
              <span>{initials}</span>
            </div>
          </div>
          <p className="text-sm text-base-content/60 max-w-[160px] truncate">
            {user.email}
          </p>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          disabled={isPending}
          className="btn btn-ghost btn-sm text-base-content/50 hover:text-error hover:bg-error/10 gap-2"
          title="Cerrar sesión"
        >
          {isPending ? (
            <span className="loading loading-spinner loading-xs" />
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
            </svg>
          )}
          <span className="hidden sm:inline">Salir</span>
        </button>
      </div>
    </header>
  )
}
