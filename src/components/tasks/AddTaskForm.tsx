'use client'

import { useState, useTransition } from 'react'
import { addTask } from '@/lib/actions/tasks'
import toast from 'react-hot-toast'

export default function AddTaskForm() {
  const [type, setType] = useState<'daily' | 'one'>('daily')
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const text = (formData.get('text') as string)?.trim()
    if (!text) return

    startTransition(async () => {
      const result = await addTask(formData)
      if (result?.error) {
        toast.error(result.error)
      } else {
        form.reset()
        toast.success('Tarea agregada')
      }
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card rounded-2xl p-4 flex items-center gap-3"
    >
      {/* Input */}
      <input
        name="text"
        type="text"
        placeholder="Nueva tarea..."
        required
        disabled={isPending}
        className="input input-ghost flex-1 text-sm focus:outline-none placeholder:text-base-content/30"
        autoComplete="off"
      />

      {/* Tipo */}
      <input type="hidden" name="type" value={type} />
      <div className="join shrink-0">
        <button
          type="button"
          onClick={() => setType('daily')}
          className={`join-item btn btn-xs ${type === 'daily' ? 'btn-primary' : 'btn-ghost text-base-content/40'}`}
        >
          Diaria
        </button>
        <button
          type="button"
          onClick={() => setType('one')}
          className={`join-item btn btn-xs ${type === 'one' ? 'btn-secondary' : 'btn-ghost text-base-content/40'}`}
        >
          Única
        </button>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="btn btn-primary btn-sm shrink-0"
      >
        {isPending ? (
          <span className="loading loading-spinner loading-xs" />
        ) : (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        )}
      </button>
    </form>
  )
}
