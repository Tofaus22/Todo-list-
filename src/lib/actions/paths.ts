'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

// ─── Tipos ────────────────────────────────────────────

export type LearningPath = {
  id: string
  user_id: string
  name: string
  description: string | null
  color: string
  icon: string | null
  created_at: string
  topics?: Topic[]
  topics_count?: number
  completed_topics?: number
}

export type Topic = {
  id: string
  path_id: string
  user_id: string
  title: string
  description: string | null
  order_index: number
  completed: boolean
  completed_at: string | null
  notes: string | null
  created_at: string
}

// ─── Queries ──────────────────────────────────────────

export async function getLearningPaths(): Promise<LearningPath[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data: paths } = await supabase
    .from('learning_paths')
    .select(`
      *,
      topics(id, completed)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  return (paths ?? []).map((p) => ({
    ...p,
    topics_count: p.topics?.length ?? 0,
    completed_topics: p.topics?.filter((t: Topic) => t.completed).length ?? 0,
    topics: undefined,
  }))
}

export async function getPathWithTopics(pathId: string): Promise<LearningPath | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('learning_paths')
    .select('*, topics(*)')
    .eq('id', pathId)
    .eq('user_id', user.id)
    .single()

  if (!data) return null

  const topics = (data.topics ?? []).sort(
    (a: Topic, b: Topic) => a.order_index - b.order_index
  )

  return { ...data, topics }
}

// ─── Path Mutations ───────────────────────────────────

export async function addLearningPath(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const name = (formData.get('name') as string)?.trim()
  const description = (formData.get('description') as string)?.trim() || null
  const color = (formData.get('color') as string) || '#1D9E75'
  const icon = (formData.get('icon') as string) || null

  if (!name) return { error: 'El nombre es requerido' }

  const { error } = await supabase.from('learning_paths').insert({
    user_id: user.id,
    name,
    description,
    color,
    icon,
  })

  if (error) return { error: error.message }
  revalidatePath('/paths')
}

export async function deleteLearningPath(pathId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('learning_paths')
    .delete()
    .eq('id', pathId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/paths')
}

// ─── Topic Mutations ──────────────────────────────────

export async function addTopic(pathId: string, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const title = (formData.get('title') as string)?.trim()
  const description = (formData.get('description') as string)?.trim() || null

  if (!title) return { error: 'El título es requerido' }

  // Obtener el orden máximo actual
  const { data: maxTopic } = await supabase
    .from('topics')
    .select('order_index')
    .eq('path_id', pathId)
    .order('order_index', { ascending: false })
    .limit(1)
    .single()

  const nextOrder = (maxTopic?.order_index ?? -1) + 1

  const { error } = await supabase.from('topics').insert({
    path_id: pathId,
    user_id: user.id,
    title,
    description,
    order_index: nextOrder,
  })

  if (error) return { error: error.message }
  revalidatePath(`/paths/${pathId}`)
}

export async function toggleTopic(topicId: string, pathId: string, completed: boolean) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('topics')
    .update({
      completed: !completed,
      completed_at: !completed ? new Date().toISOString() : null,
    })
    .eq('id', topicId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  revalidatePath(`/paths/${pathId}`)
  revalidatePath('/paths')
}

export async function updateTopicNotes(topicId: string, pathId: string, notes: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('topics')
    .update({ notes })
    .eq('id', topicId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  revalidatePath(`/paths/${pathId}`)
}

export async function reorderTopics(pathId: string, orderedIds: string[]) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const updates = orderedIds.map((id, index) =>
    supabase
      .from('topics')
      .update({ order_index: index })
      .eq('id', id)
      .eq('user_id', user.id)
  )

  await Promise.all(updates)
  revalidatePath(`/paths/${pathId}`)
}

export async function deleteTopic(topicId: string, pathId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('topics')
    .delete()
    .eq('id', topicId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  revalidatePath(`/paths/${pathId}`)
  revalidatePath('/paths')
}
