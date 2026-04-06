'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { register } from '@/lib/actions/auth'

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await register(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <>
      <h2 className="text-xl font-bold text-base-content mb-1">Crear cuenta</h2>
      <p className="text-base-content/50 text-sm mb-6">
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="link link-primary font-medium">
          Inicia sesión
        </Link>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="alert alert-error text-sm py-2 animate-fade-in">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="stroke-current shrink-0 h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className="form-control">
          <label className="label" htmlFor="email">
            <span className="label-text font-medium">Correo electrónico</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="tu@correo.com"
            className="input input-bordered w-full focus:input-primary"
            autoComplete="email"
          />
        </div>

        <div className="form-control">
          <label className="label" htmlFor="password">
            <span className="label-text font-medium">Contraseña</span>
            <span className="label-text-alt text-base-content/40">mín. 6 caracteres</span>
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="••••••••"
            className="input input-bordered w-full focus:input-primary"
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn btn-primary w-full mt-2"
        >
          {isPending ? (
            <>
              <span className="loading loading-spinner loading-sm" />
              Creando cuenta...
            </>
          ) : (
            'Crear cuenta gratis'
          )}
        </button>
      </form>
    </>
  )
}
