import type { TaskWithCompletion } from '@/lib/actions/tasks'
import TaskItem from './TaskItem'

export default function TaskList({ tasks }: { tasks: TaskWithCompletion[] }) {
  return (
    <ul className="space-y-2">
      {tasks.map((task, index) => (
        <li
          key={task.id}
          className="animate-fade-in-up"
          style={{ animationDelay: `${index * 40}ms` }}
        >
          <TaskItem task={task} />
        </li>
      ))}
    </ul>
  )
}
