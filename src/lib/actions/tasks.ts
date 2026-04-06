'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

// ─── Tipos ────────────────────────────────────────────

export type Task = {
  id: string
  user_id: string
  text: string
  type: 'daily' | 'one'
  created_at: string
  updated_at: string
  completed?: boolean
}

export type TaskWithCompletion = Task & {
  completed: boolean
}

// ─── Queries ──────────────────────────────────────────

export async function getTasks(): Promise<TaskWithCompletion[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const today = new Date().toISOString().split('T')[0]

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  const { data: completions } = await supabase
    .from('task_completions')
    .select('task_id')
    .eq('user_id', user.id)
    .eq('completed_date', today)

  const completedIds = new Set(completions?.map((c) => c.task_id) ?? [])

  return (tasks ?? []).map((t) => ({
    ...t,
    completed: completedIds.has(t.id),
  }))
}

// ─── Mutations ────────────────────────────────────────

export async function addTask(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const text = (formData.get('text') as string)?.trim()
  const type = formData.get('type') as 'daily' | 'one'

  if (!text || !['daily', 'one'].includes(type)) {
    return { error: 'Datos inválidos' }
  }

  const { error } = await supabase.from('tasks').insert({
    user_id: user.id,
    text,
    type,
  })

  if (error) return { error: error.message }

  revalidatePath('/tasks')
}

export async function toggleTask(taskId: string, currentlyCompleted: boolean) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const today = new Date().toISOString().split('T')[0]

  if (currentlyCompleted) {
    await supabase
      .from('task_completions')
      .delete()
      .eq('task_id', taskId)
      .eq('user_id', user.id)
      .eq('completed_date', today)
  } else {
    await supabase.from('task_completions').upsert({
      task_id: taskId,
      user_id: user.id,
      completed_date: today,
    })
  }

  revalidatePath('/tasks')
}

export async function deleteTask(taskId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/tasks')
}

export async function updateTask(taskId: string, text: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('tasks')
    .update({ text: text.trim(), updated_at: new Date().toISOString() })
    .eq('id', taskId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/tasks')
}
