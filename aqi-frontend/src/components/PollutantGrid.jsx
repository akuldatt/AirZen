import { useEffect, useState } from 'react'
import { POLLUTANTS } from '../constants/pollutants'

export default function PollutantGrid({ pollutants }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up"
      style={{ animationDelay:'0.1s' }}>

      <h3 className="text-sm font-bold text-gray-700 mb-4">
        Pollutant breakdown
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {POLLUTANTS.map((p, i) => {
          const val    = pollutants?.[p.key] ?? 0
          const pct    = Math.min((val / p.danger) * 100, 100)
          const status = val <= p.safe
            ? 'safe'
            : val <= p.danger ? 'moderate' : 'danger'
          const colors = {
            safe:     '#22c55e',
            moderate: '#f97316',
            danger:   '#ef4444',
          }
          const bgColors = {
            safe:     '#f0fdf4',
            moderate: '#fff7ed',
            danger:   '#fef2f2',
          }

          return (
            <div key={p.key}
              className="rounded-xl p-3 animate-fade-up
                         transition-all duration-200 hover:shadow-sm"
              style={{
                animationDelay: `${0.15 + i * 0.06}s`,
                background:     bgColors[status],
                border:         `1px solid ${colors[status]}33`,
              }}
              title={p.info}>

              {/* Label + value */}
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-gray-600">
                  {p.label}
                </span>
                <span className="text-sm font-black"
                  style={{ color: colors[status] }}>
                  {val.toFixed(1)}
                  <span className="text-xs font-normal text-gray-400 ml-0.5">
                    {p.unit}
                  </span>
                </span>
              </div>

              {/* Animated progress bar */}
              <div className="h-1.5 bg-white rounded-full
                              overflow-hidden shadow-inner">
                <div className="h-full rounded-full
                                transition-all duration-1000 ease-out"
                  style={{
                    width:           mounted ? `${pct}%` : '0%',
                    backgroundColor: colors[status],
                  }}/>
              </div>

              {/* Status + safe limit */}
              <div className="flex justify-between items-center mt-1.5">
                <span className="text-xs font-semibold"
                  style={{ color: colors[status] }}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
                <p className="text-xs text-gray-400">
                  ≤{p.safe} {p.unit}
                </p>
              </div>

            </div>
          )
        })}
      </div>
    </div>
  )
}