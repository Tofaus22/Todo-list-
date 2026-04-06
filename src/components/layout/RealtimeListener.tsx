'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function RealtimeListener() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Nos suscribimos a cualquier cambio en el esquema "public"
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        (payload) => {
          console.log('Cambio detectado por Supabase Realtime:', payload)
          // Refresca los Server Components instantáneamente sin recargar la página entera
          router.refresh()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [router, supabase])

  return null // Este componente es invisible, solo escucha
}
