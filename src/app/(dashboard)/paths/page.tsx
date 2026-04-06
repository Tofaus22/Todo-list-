import { getLearningPaths } from '@/lib/actions/paths'
import PathCard from '@/components/paths/PathCard'
import AddPathForm from '@/components/paths/AddPathForm'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Rutas de Aprendizaje' }

export default async function PathsPage() {
  const paths = await getLearningPaths()

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-base-content/50 text-sm">
            {paths.length} ruta{paths.length !== 1 ? 's' : ''} de aprendizaje
          </p>
        </div>
        <AddPathForm />
      </div>

      {/* Grid de rutas */}
      {paths.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
          {paths.map((path, i) => (
            <div
              key={path.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <PathCard path={path} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 animate-fade-in">
          <div className="text-6xl mb-4">📚</div>
          <p className="text-base-content/50 text-lg font-medium">Sin rutas aún</p>
          <p className="text-base-content/30 text-sm mt-1">
            Crea tu primera ruta de aprendizaje.
          </p>
        </div>
      )}
    </div>
  )
}
