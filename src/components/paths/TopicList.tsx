'use client'

import { useState, useTransition, useEffect } from 'react'
import { DragDropContext, Droppable } from '@hello-pangea/dnd'
import type { DropResult } from '@hello-pangea/dnd'
import { reorderTopics } from '@/lib/actions/paths'
import type { Topic } from '@/lib/actions/paths'
import TopicItem from './TopicItem'

type Props = {
  topics: Topic[]
  pathId: string
  pathColor: string
}

export default function TopicList({ topics, pathId, pathColor }: Props) {
  // Estado local para UI optimista
  const [items, setItems] = useState(topics)
  const [isPending, startTransition] = useTransition()
  const [mounted, setMounted] = useState(false)

  // Sincronizar servidor con local
  useEffect(() => {
    setItems(topics)
  }, [topics])

  useEffect(() => {
    setMounted(true)
  }, [])

  function onDragEnd(result: DropResult) {
    if (!result.destination) return
    const sourceIndex = result.source.index
    const destinationIndex = result.destination.index
    if (sourceIndex === destinationIndex) return

    // Optimistic update
    const newItems = Array.from(items)
    const [reorderedItem] = newItems.splice(sourceIndex, 1)
    newItems.splice(destinationIndex, 0, reorderedItem)
    setItems(newItems)

    // Save to server
    startTransition(async () => {
      const orderedIds = newItems.map((item) => item.id)
      await reorderTopics(pathId, orderedIds)
    })
  }

  // Evitar hydration mismatch de dnd
  if (!mounted) {
    return (
      <div className="space-y-2 opacity-50 pointer-events-none">
        {topics.map((topic, i) => (
          <div key={topic.id} className="h-[68px] bg-base-200 rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="topics-list">
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="space-y-2 relative"
          >
            {isPending && (
              <div className="absolute inset-0 bg-base-100/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl">
                <span className="loading loading-spinner text-primary loading-sm" />
              </div>
            )}
            
            {items.map((topic, index) => (
              <TopicItem
                key={topic.id}
                topic={topic}
                index={index}
                pathId={pathId}
                pathColor={pathColor}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  )
}
