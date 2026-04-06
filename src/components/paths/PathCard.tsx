import Link from 'next/link'
import type { LearningPath } from '@/lib/actions/paths'
import DeletePathButton from './DeletePathButton'

export default function PathCard({ path }: { path: LearningPath }) {
  const percent =
    (path.topics_count ?? 0) > 0
      ? Math.round(((path.completed_topics ?? 0) / (path.topics_count ?? 1)) * 100)
      : 0

  return (
    <div className="card bg-base-200 border border-base-content/5 hover:border-base-content/10 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 group">
      <div className="card-body p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
              style={{ backgroundColor: `${path.color}22` }}
            >
              {path.icon || '📚'}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base-content text-sm leading-tight line-clamp-1">
                {path.name}
              </h3>
              {path.description && (
                <p className="text-xs text-base-content/40 mt-0.5 line-clamp-1">
                  {path.description}
                </p>
              )}
            </div>
          </div>

          <DeletePathButton pathId={path.id} />
        </div>

        {/* Progress */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-base-content/40">
              {path.completed_topics}/{path.topics_count} temas
            </span>
            <span className="text-xs font-bold" style={{ color: path.color }}>
              {percent}%
            </span>
          </div>
          <progress
            className="progress w-full h-1.5"
            value={path.completed_topics ?? 0}
            max={path.topics_count || 1}
          />
        </div>

        {/* Footer */}
        <div className="card-actions justify-end mt-2">
          <Link
            href={`/paths/${path.id}`}
            className="btn btn-ghost btn-xs text-base-content/50 hover:text-base-content gap-1"
          >
            Ver temas
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  )
}
