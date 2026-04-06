import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import DashboardTopbar from '@/components/layout/DashboardTopbar'
import DashboardSidebar from '@/components/layout/DashboardSidebar'
import RealtimeListener from '@/components/layout/RealtimeListener'
import MobileBottomNav from '@/components/layout/MobileBottomNav'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="flex h-screen overflow-hidden bg-base-100 relative">
      <RealtimeListener />
      
      {/* Sidebar fijo (Solo Desktop) */}
      <DashboardSidebar />

      {/* Contenido principal */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <DashboardTopbar user={user} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 pb-28 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Navegación Fija Inferior (Solo Mobile) */}
      <MobileBottomNav />
    </div>
  )
}
