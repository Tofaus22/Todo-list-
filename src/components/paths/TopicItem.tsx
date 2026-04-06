'use client'

import { useState, useTransition } from 'react'
import { toggleTopic, updateTopicNotes, deleteTopic } from '@/lib/actions/paths'
import type { Topic } from '@/lib/actions/paths'
import toast from 'react-hot-toast'
import { Draggable } from '@hello-pangea/dnd'

type Props = {
  topic: Topic
  index: number
  pathId: string
  pathColor: string
}

export default function TopicItem({ topic, index, pathId, pathColor }: Props) {
  const [isNotesOpen, setIsNotesOpen] = useState(false)
  const [notes, setNotes] = useState(topic.notes || '')
  const [isPending, startTransition] = useTransition()

  function handleToggle() {
    startTransition(async () => {
      const result = await toggleTopic(topic.id, pathId, topic.completed)
      if (result?.error) toast.error(result.error)
    })
  }

  function handleSaveNotes() {
    if (notes === (topic.notes || '')) {
      setIsNotesOpen(false)
      return
    }
    startTransition(async () => {
      const result = await updateTopicNotes(topic.id, pathId, notes)
      if (result?.error) toast.error(result.error)
      else toast.success('Notas guardadas')
      setIsNotesOpen(false)
    })
  }

  function handleDelete() {
    if (!confirm('¿Eliminar este tema?')) return
    startTransition(async () => {
      const result = await deleteTopic(topic.id, pathId)
      if (result?.error) toast.error(result.error)
    })
  }

  return (
    <Draggable draggableId={topic.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`group flex flex-col gap-2 p-3 rounded-xl bg-base-200 border transition-all duration-200
            ${topic.completed ? 'border-success/20 bg-success/5' : 'border-base-content/5 hover:border-base-content/10'}
            ${snapshot.isDragging ? 'shadow-xl scale-[1.02] border-primary z-50 task-dragging' : ''}
            ${isPending ? 'opacity-50 pointer-events-none' : ''}
          `}
        >
          {/* Main Row */}
          <div className="flex items-start gap-3">
            {/* Drag Handle */}
            <div
              {...provided.dragHandleProps}
              className="mt-1 text-base-content/20 hover:text-base-content/50 transition-colors cursor-grab active:cursor-grabbing shrink-0"
              title="Arrastrar para reordenar"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
              </svg>
            </div>

            {/* Checkbox */}
            <button
              onClick={handleToggle}
              disabled={isPending}
              className="mt-1 flex-shrink-0 w-5 h-5 rounded border-2 transition-all duration-200 flex items-center justify-center"
              style={{
                borderColor: topic.completed ? '#00ba34' : 'oklch(var(--bc) / 0.2)',
                backgroundColor: topic.completed ? '#00ba34' : 'transparent',
              }}
            >
              {topic.completed && (
                <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
                </svg>
              )}
            </button>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium transition-colors ${topic.completed ? 'text-base-content/40 line-through' : 'text-base-content'}`}>
                {topic.title}
              </p>
              {topic.description && (
                <p className="text-xs text-base-content/50 mt-0.5 line-clamp-2">
                  {topic.description}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                onClick={() => setIsNotesOpen(!isNotesOpen)}
                className={`btn btn-ghost btn-xs ${topic.notes ? 'text-primary' : 'text-base-content/40 hover:text-primary'}`}
                title="Notas"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-ghost btn-xs text-base-content/40 hover:text-error"
                title="Eliminar"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                </svg>
              </button>
            </div>
          </div>

          {/* Notes Area */}
          {isNotesOpen && (
            <div className="mt-2 pl-11 pr-2 animate-fade-in-up">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Añade tus apuntes aquí..."
                rows={3}
                className="textarea textarea-bordered w-full text-sm resize-y bg-base-100"
              />
              <div className="flex justify-end gap-2 mt-2">
                <button
                  onClick={() => {
                    setIsNotesOpen(false)
                    setNotes(topic.notes || '')
                  }}
                  className="btn btn-ghost btn-xs"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveNotes}
                  className="btn btn-primary btn-xs"
                >
                  Guardar notas
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </Draggable>
  )
}
