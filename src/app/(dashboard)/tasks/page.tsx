import { getTasks } from '@/lib/actions/tasks'
import AddTaskForm from '@/components/tasks/AddTaskForm'
import TaskList from '@/components/tasks/TaskList'
import DayStats from '@/components/tasks/DayStats'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mis Tareas' }

export default async function TasksPage() {
  const tasks = await getTasks()

  const dailyTasks = tasks.filter((t) => t.type === 'daily')
  const onceTasks = tasks.filter((t) => t.type === 'one')
  const completedToday = tasks.filter((t) => t.completed).length

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      {/* Stats del día */}
      <DayStats
        total={tasks.length}
        completed={completedToday}
        daily={dailyTasks.length}
        once={onceTasks.length}
      />

      {/* Formulario nueva tarea */}
      <AddTaskForm />

      {/* Lista de tareas diarias */}
      {dailyTasks.length > 0 && (
        <div className="animate-fade-in-up delay-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <h2 className="text-sm font-semibold text-base-content/70 uppercase tracking-wider">
              Tareas Diarias
            </h2>
            <div className="badge badge-primary badge-sm">{dailyTasks.length}</div>
          </div>
          <TaskList tasks={dailyTasks} />
        </div>
      )}

      {/* Lista de tareas únicas */}
      {onceTasks.length > 0 && (
        <div className="animate-fade-in-up delay-200">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-secondary" />
            <h2 className="text-sm font-semibold text-base-content/70 uppercase tracking-wider">
              Tareas Únicas
            </h2>
            <div className="badge badge-secondary badge-sm">{onceTasks.length}</div>
          </div>
          <TaskList tasks={onceTasks} />
        </div>
      )}

      {/* Empty state */}
      {tasks.length === 0 && (
        <div className="text-center py-16 animate-fade-in">
          <div className="text-6xl mb-4">✅</div>
          <p className="text-base-content/50 text-lg font-medium">¡Todo listo!</p>
          <p className="text-base-content/30 text-sm mt-1">
            Agrega tu primera tarea para empezar.
          </p>
        </div>
      )}
    </div>
  )
}
