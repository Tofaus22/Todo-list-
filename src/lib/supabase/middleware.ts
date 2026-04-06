import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refrescar session — NO escribir código entre esto y getUser()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  const isAuth = !!user
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register')

  // Redirigir al login si no está autenticado y no está en página de auth
  if (!isAuth && !isAuthPage && pathname !== '/') {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Redirigir al dashboard si ya está autenticado y va al login/register
  if (isAuth && isAuthPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/tasks'
    return NextResponse.redirect(url)
  }

  // Redirigir raíz al dashboard o login
  if (pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = isAuth ? '/tasks' : '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
