'use client'

import { useState, useTransition } from 'react'
import { toggleTask, deleteTask, updateTask } from '@/lib/actions/tasks'
import type { TaskWithCompletion } from '@/lib/actions/tasks'
import toast from 'react-hot-toast'

export default function TaskItem({ task }: { task: TaskWithCompletion }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(task.text)
  const [isPending, startTransition] = useTransition()

  function handleToggle() {
    startTransition(async () => {
      const result = await toggleTask(task.id, task.completed)
      if (result?.error) toast.error(result.error)
    })
  }

  function handleDelete() {
    if (!confirm('¿Eliminar esta tarea?')) return
    startTransition(async () => {
      const result = await deleteTask(task.id)
      if (result?.error) toast.error(result.error)
      else toast.success('Tarea eliminada')
    })
  }

  function handleSaveEdit() {
    if (!editText.trim() || editText === task.text) {
      setIsEditing(false)
      setEditText(task.text)
      return
    }
    startTransition(async () => {
      const result = await updateTask(task.id, editText)
      if (result?.error) toast.error(result.error)
      else setIsEditing(false)
    })
  }

  return (
    <div
      className={`group flex items-center gap-3 px-4 py-3 rounded-xl bg-base-200 border transition-all duration-200
        ${task.completed
          ? 'border-success/20 bg-success/5'
          : 'border-base-content/5 hover:border-base-content/10'
        }
        ${isPending ? 'opacity-60 pointer-events-none' : ''}
      `}
    >
      {/* Checkbox */}
      <button
        onClick={handleToggle}
        disabled={isPending}
        className={`flex-shrink-0 w-5 h-5 rounded-full border-2 transition-all duration-200 flex items-center justify-center
          ${task.completed
            ? 'bg-success border-success text-success-content'
            : 'border-base-content/20 hover:border-primary'
          }`}
        aria-label={task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
      >
        {task.completed && (
          <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
          </svg>
        )}
      </button>

      {/* Texto / Edición */}
      {isEditing ? (
        <input
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleSaveEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSaveEdit()
            if (e.key === 'Escape') {
              setIsEditing(false)
              setEditText(task.text)
            }
          }}
          className="flex-1 bg-transparent text-sm outline-none border-b border-primary text-base-content"
          autoFocus
        />
      ) : (
        <span
          className={`flex-1 text-sm leading-relaxed transition-all ${
            task.completed
              ? 'line-through text-base-content/30'
              : 'text-base-content'
          }`}
        >
          {task.text}
        </span>
      )}

      {/* Badge tipo */}
      <span className={`badge badge-xs shrink-0 ${task.type === 'daily' ? 'badge-primary' : 'badge-secondary'}`}>
        {task.type === 'daily' ? '↻' : '→'}
      </span>

      {/* Acciones (visibles en hover) */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0">
        <button
          onClick={() => setIsEditing(true)}
          className="btn btn-ghost btn-xs text-base-content/40 hover:text-primary"
          title="Editar"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
          </svg>
        </button>
        <button
          onClick={handleDelete}
          className="btn btn-ghost btn-xs text-base-content/40 hover:text-error"
          title="Eliminar"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
          </svg>
        </button>
      </div>
    </div>
  )
}
