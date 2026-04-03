import { useQuery } from '@tanstack/react-query'
import { fetchCorrelation } from '../api/aqi.api'

export default function CorrelationChart({ city, coords }) {
  const effectiveCity = city || 'Delhi'

  const { data, isLoading } = useQuery({
    queryKey: ['correlation', effectiveCity, coords?.lat],
    queryFn:  () => fetchCorrelation(effectiveCity),
    enabled:  true,
  })

  if (isLoading) {
    return (
      <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up">
        <h3 className="text-sm font-bold text-gray-700 mb-3">
          Weather vs AQI correlation
        </h3>
        <div className="flex items-center justify-center h-32">
          <div className="w-8 h-8 border-2 border-blue-400
                          border-t-transparent rounded-full animate-spin"/>
        </div>
      </div>
    )
  }

  if (!data?.data?.length) {
    return (
      <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up">
        <h3 className="text-sm font-bold text-gray-700 mb-3">
          Weather vs AQI correlation
        </h3>
        <div className="flex flex-col items-center justify-center
                        h-32 gap-2 rounded-xl"
          style={{ background:'rgba(0,0,0,0.02)' }}>
          <span style={{ fontSize:'28px' }}>📊</span>
          <p className="text-xs text-gray-400 text-center">
            Search more cities to build correlation data
          </p>
        </div>
      </div>
    )
  }

  const correlations = data.data

  return (
    <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up"
      style={{ animationDelay:'0.4s' }}>

      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <span style={{ fontSize:'20px' }}>📊</span>
        <div>
          <h3 className="text-sm font-bold text-gray-700">
            Weather vs AQI correlation
          </h3>
          <p className="text-xs text-gray-400">
            Which factors affect air quality most
          </p>
        </div>
      </div>

      {/* Correlation bars */}
      <div className="space-y-3 mb-4">
        {correlations.map((item, i) => {
          const absR  = Math.abs(item.r)
          const pct   = absR * 100
          const isNeg = item.direction === 'negative'
          const color = isNeg ? '#22c55e' : '#ef4444'
          const impact = item.impact

          return (
            <div key={i} className="animate-fade-up"
              style={{ animationDelay:`${i * 0.08}s` }}>

              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-gray-600">
                  {item.factor}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-full
                                   font-medium"
                    style={{
                      background: impact === 'high'
                        ? 'rgba(239,68,68,0.1)'
                        : impact === 'medium'
                        ? 'rgba(245,158,11,0.1)'
                        : 'rgba(34,197,94,0.1)',
                      color: impact === 'high'
                        ? '#dc2626'
                        : impact === 'medium'
                        ? '#d97706'
                        : '#16a34a',
                    }}>
                    {impact}
                  </span>
                  <span className="text-xs font-bold"
                    style={{ color }}>
                    {item.r > 0 ? '+' : ''}{item.r}
                  </span>
                </div>
              </div>

              {/* Bar */}
              <div className="relative h-2 bg-gray-100 rounded-full
                              overflow-hidden">
                <div className="absolute top-0 h-full rounded-full
                               transition-all duration-1000 ease-out"
                  style={{
                    width:      `${pct}%`,
                    background: color,
                    left:       isNeg ? `${50 - pct/2}%` : '50%',
                  }}/>
                <div className="absolute top-0 h-full w-px bg-gray-300"
                  style={{ left:'50%' }}/>
              </div>

              <div className="flex justify-between text-xs
                              text-gray-300 mt-0.5">
                <span>reduces AQI</span>
                <span>raises AQI</span>
              </div>

            </div>
          )
        })}
      </div>

      {/* Insight */}
      {data.insight && (
        <div className="rounded-xl p-3 text-xs leading-relaxed"
          style={{
            background: 'rgba(59,130,246,0.08)',
            color:      '#1d4ed8',
            border:     '1px solid rgba(59,130,246,0.2)',
          }}>
          💡 {data.insight}
        </div>
      )}

      <p className="text-xs text-gray-400 text-right mt-2">
        Based on {data.total_rows} readings
      </p>

    </div>
  )
}