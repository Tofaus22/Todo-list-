'use server'

import { createClient } from '@/lib/supabase/server'

export type HabitStat = {
  text: string
  totalActiveDays: number
  completedDays: number
  completionRate: number
}

export type StatsData = {
  last7DaysRate: number
  last30DaysRate: number
  dailyTrends: { date: string; rate: number; completedCount: number; activeTasksCount: number }[]
  topHabits: HabitStat[]
  strugglingHabits: HabitStat[]
}

export async function getStats(): Promise<StatsData | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // 1. Fetch all 'daily' tasks
  const { data: tasks } = await supabase
    .from('tasks')
    .select('id, text, created_at')
    .eq('user_id', user.id)
    .eq('type', 'daily')

  if (!tasks || tasks.length === 0) {
    return {
      last7DaysRate: 0,
      last30DaysRate: 0,
      dailyTrends: [],
      topHabits: [],
      strugglingHabits: [],
    }
  }

  // 2. Fetch completions for last 30 days
  const today = new Date()
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(today.getDate() - 29) // 29 to include today as the 30th day
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0]

  const { data: completions } = await supabase
    .from('task_completions')
    .select('task_id, completed_date')
    .eq('user_id', user.id)
    .gte('completed_date', thirtyDaysAgoStr)

  const completionsArr = completions || []

  const dailyTrends = []
  const days = 30

  let totalCompletions30 = 0
  let totalActive30 = 0

  let totalCompletions7 = 0
  let totalActive7 = 0

  const habitStatsMap: Record<string, HabitStat> = {}
  tasks.forEach((t) => {
    habitStatsMap[t.id] = {
      text: t.text,
      totalActiveDays: 0,
      completedDays: 0,
      completionRate: 0,
    }
  })

  // Calculate day by day
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(today.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]

    // Active tasks on this date
    const activeTasks = tasks.filter((t) => {
      const createdDate = t.created_at.split('T')[0]
      return createdDate <= dateStr
    })
    const activeTasksCount = activeTasks.length

    // Completions on this date strictly for active 'daily' tasks
    const dateCompletions = completionsArr.filter((c) => c.completed_date === dateStr)
    const completedCount = dateCompletions.filter((c) =>
      activeTasks.some((t) => t.id === c.task_id)
    ).length

    const rate = activeTasksCount > 0 ? Math.round((completedCount / activeTasksCount) * 100) : 0

    dailyTrends.push({
      date: dateStr,
      rate,
      completedCount,
      activeTasksCount,
    })

    totalCompletions30 += completedCount
    totalActive30 += activeTasksCount

    if (i < 7) {
      totalCompletions7 += completedCount
      totalActive7 += activeTasksCount
    }

    // Individual habit processing
    activeTasks.forEach((t) => {
      habitStatsMap[t.id].totalActiveDays += 1
      if (dateCompletions.some((c) => c.task_id === t.id)) {
        habitStatsMap[t.id].completedDays += 1
      }
    })
  }

  const last30DaysRate =
    totalActive30 > 0 ? Math.round((totalCompletions30 / totalActive30) * 100) : 0
  const last7DaysRate =
    totalActive7 > 0 ? Math.round((totalCompletions7 / totalActive7) * 100) : 0

  const habitStatsList = Object.values(habitStatsMap).map((h) => ({
    ...h,
    completionRate:
      h.totalActiveDays > 0 ? Math.round((h.completedDays / h.totalActiveDays) * 100) : 0,
  }))

  habitStatsList.sort((a, b) => b.completionRate - a.completionRate)

  const topHabits = habitStatsList.slice(0, 3)
  
  const strugglingHabits = [...habitStatsList]
    .filter((h) => h.completionRate < 100)
    .sort((a, b) => a.completionRate - b.completionRate)
    .slice(0, 3)

  return {
    last7DaysRate,
    last30DaysRate,
    dailyTrends,
    topHabits,
    strugglingHabits,
  }
}
