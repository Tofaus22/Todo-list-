'use client'

import { useState, useTransition } from 'react'
import { addTopic } from '@/lib/actions/paths'
import toast from 'react-hot-toast'

export default function AddTopicForm({ pathId }: { pathId: string }) {
  const [isPending, startTransition] = useTransition()
  const [isExpanded, setIsExpanded] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    
    const title = (formData.get('title') as string)?.trim()
    if (!title) return

    startTransition(async () => {
      const result = await addTopic(pathId, formData)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Tema agregado')
        form.reset()
        setIsExpanded(false)
      }
    })
  }

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="w-full py-4 border-2 border-dashed border-base-content/10 rounded-xl text-base-content/40 hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-1 group"
      >
        <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span className="text-sm font-medium">Agregar tema</span>
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card p-4 rounded-xl space-y-3 animate-fade-in-up">
      <input
        name="title"
        type="text"
        placeholder="Título del tema (ej: Variables y Tipos)"
        required
        disabled={isPending}
        className="input input-bordered w-full text-sm"
        autoFocus
      />
      
      <textarea
        name="description"
        placeholder="Descripción o enlace (opcional)"
        disabled={isPending}
        rows={2}
        className="textarea textarea-bordered w-full text-sm resize-none"
      />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded(false)}
          disabled={isPending}
          className="btn btn-ghost btn-sm flex-1"
        >
          Cancelar
        </button>
        <button 
          type="submit" 
          disabled={isPending} 
          className="btn btn-primary btn-sm flex-1"
        >
          {isPending ? <span className="loading loading-spinner loading-xs" /> : 'Guardar tema'}
        </button>
      </div>
    </form>
  )
}
