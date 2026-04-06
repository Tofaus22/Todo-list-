import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Autenticación',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in-up">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/20 mb-4">
            <svg
              className="w-7 h-7 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-base-content">TareasApp</h1>
          <p className="text-base-content/50 text-sm mt-1">Productividad personal</p>
        </div>

        {/* Card */}
        <div className="card bg-base-200 shadow-xl border border-base-content/5">
          <div className="card-body">{children}</div>
        </div>
      </div>
    </div>
  )
}
