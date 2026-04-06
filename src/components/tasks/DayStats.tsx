type Props = {
  total: number
  completed: number
  daily: number
  once: number
}

export default function DayStats({ total, completed, daily, once }: Props) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-semibold text-base-content/40 uppercase tracking-wider mb-1">
            Progreso de hoy
          </p>
          <p className="text-2xl font-bold text-base-content">
            {completed}
            <span className="text-base-content/30 text-lg font-normal"> / {total}</span>
          </p>
        </div>

        {/* Radial progress */}
        <div
          className="radial-progress text-primary text-sm font-bold"
          style={{ '--value': percent, '--size': '64px', '--thickness': '5px' } as React.CSSProperties}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {percent}%
        </div>
      </div>

      {/* Barra de progreso */}
      <progress
        className="progress progress-primary w-full h-2 mb-4"
        value={completed}
        max={total || 1}
      />

      {/* Mini stats */}
      <div className="flex gap-4">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-xs text-base-content/50">
            <span className="font-semibold text-base-content">{daily}</span> diarias
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-secondary" />
          <span className="text-xs text-base-content/50">
            <span className="font-semibold text-base-content">{once}</span> únicas
          </span>
        </div>
        {total > 0 && completed === total && (
          <div className="ml-auto flex items-center gap-1 text-success text-xs font-semibold animate-fade-in">
            🎉 ¡Completado todo!
          </div>
        )}
      </div>
    </div>
  )
}
