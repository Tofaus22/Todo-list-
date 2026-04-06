'use client'

import { useState, useTransition } from 'react'
import { addLearningPath } from '@/lib/actions/paths'
import toast from 'react-hot-toast'

const COLORS = [
  '#1D9E75', // verde esmeralda
  '#6366F1', // índigo
  '#EC4899', // rosa
  '#F59E0B', // ámbar
  '#3B82F6', // azul
  '#8B5CF6', // violeta
  '#10B981', // verde
  '#EF4444', // rojo
]

const ICONS = ['📚', '💻', '🎨', '🔬', '🎵', '🌍', '💡', '🚀', '🧠', '⚡']

export default function AddPathForm() {
  const [open, setOpen] = useState(false)
  const [color, setColor] = useState(COLORS[0])
  const [icon, setIcon] = useState(ICONS[0])
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set('color', color)
    formData.set('icon', icon)

    startTransition(async () => {
      const result = await addLearningPath(formData)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Ruta creada')
        form.reset()
        setOpen(false)
        setColor(COLORS[0])
        setIcon(ICONS[0])
      }
    })
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn btn-primary btn-sm gap-2"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Nueva ruta
      </button>

      {/* Modal */}
      {open && (
        <>
          {/* Backdrop fijo */}
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          {/* Contenedor de Scroll */}
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 sm:p-6 pb-12">
              
              {/* Dialog Panel */}
              <div className="relative w-full max-w-md bg-base-200 rounded-2xl p-6 text-left shadow-2xl border border-base-content/10 animate-fade-in-up my-8">
                <h2 className="text-lg font-bold mb-3">Nueva ruta de aprendizaje</h2>
                
                <form onSubmit={handleSubmit} className="space-y-3">
              {/* Nombre */}
              <div className="form-control">
                <label className="label" htmlFor="path-name">
                  <span className="label-text font-medium">Nombre *</span>
                </label>
                <input
                  id="path-name"
                  name="name"
                  type="text"
                  required
                  placeholder="ej: JavaScript Avanzado"
                  className="input input-bordered w-full"
                />
              </div>

              {/* Descripción */}
              <div className="form-control">
                <label className="label" htmlFor="path-desc">
                  <span className="label-text font-medium">Descripción</span>
                  <span className="label-text-alt text-base-content/40">opcional</span>
                </label>
                <textarea
                  id="path-desc"
                  name="description"
                  placeholder="Describe el objetivo de esta ruta..."
                  rows={2}
                  className="textarea textarea-bordered w-full text-sm resize-none"
                />
              </div>

              {/* Contenedor de Color e Ícono (Ahorra espacio vertical) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Color */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text font-medium">Color</span>
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`w-7 h-7 rounded-full transition-all duration-150 ${
                          color === c ? 'ring-2 ring-offset-2 ring-offset-base-200 scale-110' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c, ['--tw-ring-color' as string]: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Icono */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text font-medium">Ícono</span>
                  </label>
                  <div className="flex gap-1.5 flex-wrap">
                    {ICONS.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => setIcon(ic)}
                        className={`w-8 h-8 rounded-xl text-lg transition-all duration-150 ${
                          icon === ic
                            ? 'bg-base-content/20 ring-2 ring-primary scale-110'
                            : 'bg-base-content/5 hover:bg-base-content/10'
                        }`}
                      >
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn btn-ghost flex-1"
                >
                  Cancelar
                </button>
                <button type="submit" disabled={isPending} className="btn btn-primary flex-1">
                  {isPending ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    'Crear ruta'
                  )}
                </button>
              </div>
            </form>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
