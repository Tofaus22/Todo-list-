import { getStats } from '@/lib/actions/stats'
import { redirect } from 'next/navigation'

export default async function StatsPage() {
  const stats = await getStats()
  if (!stats) redirect('/login')

  const { last7DaysRate, last30DaysRate, dailyTrends, topHabits, strugglingHabits } = stats

  const trendDiff = last7DaysRate - last30DaysRate
  const isPositiveTrend = trendDiff >= 0

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-base-content mb-2">Progreso y Estadísticas</h1>
        <p className="text-base-content/60 text-sm">
          Monitorea la consistencia de tus hábitos diarios y observa cómo mejoras con el tiempo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card: Últimos 7 Días */}
        <div className="stats shadow bg-base-100 border border-base-content/5">
          <div className="stat">
            <div className="stat-figure text-primary">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="stat-title text-base-content/60">Éxito Semanal</div>
            <div className="stat-value text-primary">{last7DaysRate}%</div>
            <div className="stat-desc mt-1">
              {trendDiff === 0 
                ? 'Consistencia mantenida vs 30 días'
                : (isPositiveTrend ? `↗︎ ${trendDiff}% mejor que tu mes actual` : `↘︎ ${Math.abs(trendDiff)}% peor que tu mes actual`)}
            </div>
          </div>
        </div>

        {/* Card: Últimos 30 Días */}
        <div className="stats shadow bg-base-100 border border-base-content/5">
          <div className="stat">
            <div className="stat-figure text-secondary">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="stat-title text-base-content/60">Éxito Mensual</div>
            <div className="stat-value text-secondary">{last30DaysRate}%</div>
            <div className="stat-desc mt-1">Promedio de los últimos 30 días</div>
          </div>
        </div>
      </div>

      {/* Gráfico */}
      <div className="p-6 rounded-3xl bg-base-100 border border-base-content/10 shadow-sm">
        <h3 className="text-lg font-bold mb-6 text-base-content/80">Tendencia de Cumplimiento (Últimos 30 Días)</h3>
        
        <div className="h-44 w-full flex items-end gap-1 sm:gap-2">
          {dailyTrends.map((day) => (
             <div 
               key={day.date} 
               className="flex-1 flex flex-col justify-end group relative h-full"
             >
               {/* Tooltip on hover */}
               <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-base-content text-base-100 text-[10px] sm:text-xs rounded px-2 py-1 pointer-events-none transition-opacity whitespace-nowrap z-10 w-max hidden sm:block">
                 {day.date}: {day.rate}% ({day.completedCount}/{day.activeTasksCount})
               </div>
               
               <div 
                 className={`w-full rounded-t-sm transition-all duration-300 ease-in-out
                   ${day.rate === 100 ? 'bg-success/90 hover:bg-success' : 
                     day.rate >= 50 ? 'bg-primary/80 hover:bg-primary' : 
                     day.rate > 0 ? 'bg-warning/80 hover:bg-warning' : 'bg-base-content/10'}
                 `}
                 style={{ height: `${Math.max(day.rate, 3)}%` }}
               />
             </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] sm:text-xs text-base-content/40 mt-4 px-1 font-medium">
          <span>{dailyTrends[0]?.date.slice(5)}</span>
          <span>{dailyTrends[dailyTrends.length - 1]?.date.slice(5)}</span>
        </div>
      </div>

      {/* Resumen por Hábito */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        {/* Hábitos más fuertes */}
        <div className="bg-base-100 border border-base-content/10 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6 w-full">
            <div className="p-2 bg-success/15 text-success rounded-xl">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
              </svg>
            </div>
            <h3 className="font-bold text-base-content/80">Racha Imparable</h3>
          </div>
          
          {topHabits.length > 0 ? (
            <div className="space-y-4">
              {topHabits.map(habit => (
                <div key={habit.text}>
                  <div className="flex justify-between text-sm mb-1 font-medium">
                    <span className="text-base-content/80 truncate w-3/4">{habit.text}</span>
                    <span className="text-success font-semibold">{habit.completionRate}%</span>
                  </div>
                  <progress className="progress progress-success w-full bg-success/10" value={habit.completionRate} max="100"></progress>
                  <p className="text-[10px] text-base-content/40 mt-1">{habit.completedDays} días de {habit.totalActiveDays}</p>
                </div>
              ))}
            </div>
          ) : (
             <p className="text-sm text-base-content/50">Aún no hay datos para mostrar rachas. ¡Empieza a completar tus hábitos!</p>
          )}
        </div>

        {/* Hábitos por mejorar */}
        <div className="bg-base-100 border border-base-content/10 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6 w-full">
            <div className="p-2 bg-error/15 text-error rounded-xl">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="font-bold text-base-content/80">Para Enfocarte</h3>
          </div>

          {strugglingHabits.length > 0 ? (
            <div className="space-y-4">
              {strugglingHabits.map(habit => (
                <div key={habit.text}>
                  <div className="flex justify-between text-sm mb-1 font-medium">
                    <span className="text-base-content/80 truncate w-3/4">{habit.text}</span>
                    <span className="text-error font-semibold">{habit.completionRate}%</span>
                  </div>
                  <progress className="progress progress-error w-full bg-error/10" value={habit.completionRate} max="100"></progress>
                  <p className="text-[10px] text-base-content/40 mt-1">{habit.completedDays} días de {habit.totalActiveDays}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-base-content/50">
              {topHabits.length > 0 ? "¡Excelente! Estás completando todos tus hábitos con éxito perfecto." : "Aún no hay datos para mostrar hábitos por mejorar."}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
