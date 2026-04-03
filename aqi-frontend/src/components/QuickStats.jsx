import { useQuery } from '@tanstack/react-query'
import { fetchHistoryStats } from '../api/aqi.api'
import { getAqiLevel } from '../utils/aqiColor'

export default function QuickStats({ aqiData }) {
  const { data } = useQuery({
    queryKey: ['history-stats'],
    queryFn:  fetchHistoryStats,
  })
  const stats = data?.data
  const level = getAqiLevel(aqiData?.aqi || 0)

  const tips = {
    'Good':                          { tip:'Great day for outdoor activities!', icon:'🌳' },
    'Moderate':                      { tip:'Sensitive groups should limit outdoor activity.', icon:'😷' },
    'Unhealthy for Sensitive Groups':{ tip:'Children and elderly should stay indoors.', icon:'⚠️' },
    'Unhealthy':                     { tip:'Avoid prolonged outdoor exertion.', icon:'🚫' },
    'Very Unhealthy':                { tip:'Everyone should avoid going outside.', icon:'🔴' },
    'Hazardous':                     { tip:'Emergency conditions. Stay indoors!', icon:'☠️' },
  }
  const currentTip = tips[level.label] || tips['Moderate']

  return (
    <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up
                    space-y-4" style={{ animationDelay:'0.4s' }}>

      <h3 className="text-sm font-bold text-gray-700">
        Quick Stats
      </h3>

      {/* Current tip */}
      <div className="rounded-xl p-3 text-center"
        style={{ background: level.bg, border:`1px solid ${level.color}33` }}>
        <div className="text-2xl mb-1">{currentTip.icon}</div>
        <p className="text-xs font-semibold" style={{ color: level.text }}>
          {currentTip.tip}
        </p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-2">
          {[
            { label:'Total searches', value: stats.total_searches, icon:'🔍', color:'#3b82f6' },
            { label:'Cities explored', value: stats.unique_cities,  icon:'🌆', color:'#22c55e' },
            { label:'Avg AQI',  value: Math.round(stats.avg_aqi||0), icon:'📊', color:'#f59e0b' },
            { label:'Best AQI', value: stats.best_aqi||0, icon:'😊', color:'#22c55e' },
          ].map((s,i) => (
            <div key={i} className="rounded-xl p-3 text-center"
              style={{ background:'rgba(0,0,0,0.03)' }}>
              <div className="text-lg">{s.icon}</div>
              <p className="text-xs text-gray-400 mt-1">{s.label}</p>
              <p className="text-sm font-bold mt-0.5"
                style={{ color: s.color }}>
                {s.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* AQI Scale reference */}
      <div>
        <p className="text-xs font-semibold text-gray-500 mb-2">
          AQI Scale
        </p>
        <div className="space-y-1.5">
          {[
            { range:'0-50',   label:'Good',           color:'#00e400' },
            { range:'51-100', label:'Moderate',        color:'#e6c800' },
            { range:'101-150',label:'Unhealthy (SG)',  color:'#ff7e00' },
            { range:'151-200',label:'Unhealthy',       color:'#ff0000' },
            { range:'201-300',label:'Very Unhealthy',  color:'#8f3f97' },
            { range:'301+',   label:'Hazardous',       color:'#7e0023' },
          ].map(s => (
            <div key={s.range}
              className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: s.color }}/>
              <span className="text-xs text-gray-500 w-16 flex-shrink-0">
                {s.range}
              </span>
              <span className="text-xs font-medium text-gray-600">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}