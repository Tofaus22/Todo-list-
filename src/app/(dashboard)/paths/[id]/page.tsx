import { getPathWithTopics } from '@/lib/actions/paths'
import { notFound } from 'next/navigation'
import TopicList from '@/components/paths/TopicList'
import AddTopicForm from '@/components/paths/AddTopicForm'
import Link from 'next/link'
import type { Metadata } from 'next'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const path = await getPathWithTopics(id)
  return { title: path?.name ?? 'Ruta de Aprendizaje' }
}

export default async function PathDetailPage({ params }: Props) {
  const { id } = await params
  const path = await getPathWithTopics(id)

  if (!path) notFound()

  const topics = path.topics ?? []
  const completed = topics.filter((t) => t.completed).length
  const percent = topics.length > 0 ? Math.round((completed / topics.length) * 100) : 0

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up">
      {/* Breadcrumb */}
      <div className="text-sm breadcrumbs text-base-content/40 mb-6">
        <ul>
          <li><Link href="/paths">Rutas</Link></li>
          <li className="text-base-content/70">{path.name}</li>
        </ul>
      </div>

      {/* Header de la ruta */}
      <div className="glass-card rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
              style={{ backgroundColor: `${path.color}20` }}
            >
              {path.icon || '📚'}
            </div>
            <div>
              <h1 className="text-xl font-bold text-base-content">{path.name}</h1>
              {path.description && (
                <p className="text-sm text-base-content/50 mt-0.5">{path.description}</p>
              )}
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="text-2xl font-bold" style={{ color: path.color }}>
              {percent}%
            </p>
            <p className="text-xs text-base-content/40">{completed}/{topics.length} temas</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <progress
            className="progress w-full h-2"
            value={completed}
            max={topics.length || 1}
            style={{ ['--tw-progress-fill' as string]: path.color } as React.CSSProperties}
          />
        </div>
      </div>

      {/* Lista de temas */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-sm font-semibold text-base-content/70 uppercase tracking-wider">
            Temas
          </h2>
          <div className="badge badge-sm badge-ghost">{topics.length}</div>
        </div>

        <TopicList topics={topics} pathId={path.id} pathColor={path.color} />
      </div>

      {/* Agregar tema */}
      <AddTopicForm pathId={path.id} />
    </div>
  )
}
