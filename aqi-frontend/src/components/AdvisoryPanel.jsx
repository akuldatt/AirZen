import { useState } from 'react'

export default function AdvisoryPanel({ advisory }) {
  const [activeGroup, setActiveGroup] = useState('general')

  const groups = [
    { key:'general',   label:'General',   icon:'👥' },
    { key:'sensitive', label:'Sensitive', icon:'🫁' },
    { key:'children',  label:'Children',  icon:'👶' },
    { key:'elderly',   label:'Elderly',   icon:'👴' },
  ]

  return (
    <div className="glass-white rounded-2xl shadow-sm p-5 space-y-4
                    animate-fade-up"
      style={{ animationDelay:'0.2s' }}>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-700">
          Health advisory
        </h3>
        <span className="text-xs font-semibold px-3 py-1 rounded-full"
          style={{
            background: `${advisory.color}22`,
            color:       advisory.color,
          }}>
          {advisory.category}
        </span>
      </div>

      {/* Dos and Donts */}
      <div className="grid grid-cols-1 gap-3">

        {/* Dos */}
        <div className="rounded-xl p-4"
          style={{
            background: 'rgba(34,197,94,0.08)',
            border:     '1px solid rgba(34,197,94,0.2)',
          }}>
          <p className="text-xs font-bold uppercase tracking-wide mb-3"
            style={{ color:'#16a34a' }}>
            ✓ Do's
          </p>
          <ul className="space-y-2">
            {advisory.dos.map((item, i) => (
              <li key={i}
                className="flex gap-2 text-xs leading-relaxed
                           animate-fade-up"
                style={{
                  animationDelay: `${i * 0.04}s`,
                  color:          '#166534',
                }}>
                <span style={{ color:'#22c55e', flexShrink:0,
                               marginTop:'2px' }}>
                  •
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Donts */}
        <div className="rounded-xl p-4"
          style={{
            background: 'rgba(239,68,68,0.08)',
            border:     '1px solid rgba(239,68,68,0.2)',
          }}>
          <p className="text-xs font-bold uppercase tracking-wide mb-3"
            style={{ color:'#dc2626' }}>
            ✕ Don'ts
          </p>
          <ul className="space-y-2">
            {advisory.donts.map((item, i) => (
              <li key={i}
                className="flex gap-2 text-xs leading-relaxed
                           animate-fade-up"
                style={{
                  animationDelay: `${i * 0.04}s`,
                  color:          '#7f1d1d',
                }}>
                <span style={{ color:'#ef4444', flexShrink:0,
                               marginTop:'2px' }}>
                  •
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Group tabs */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase
                      tracking-wide mb-2">
          Advice by group
        </p>
        <div className="grid grid-cols-4 gap-1 mb-3">
          {groups.map(g => (
            <button key={g.key}
              onClick={() => setActiveGroup(g.key)}
              className="flex flex-col items-center gap-1 py-2 px-1
                         rounded-xl text-xs font-medium
                         transition-all duration-200"
              style={{
                background: activeGroup === g.key
                  ? `${advisory.color}22`
                  : 'rgba(0,0,0,0.03)',
                color: activeGroup === g.key
                  ? advisory.color
                  : '#6b7280',
                border: activeGroup === g.key
                  ? `1px solid ${advisory.color}44`
                  : '1px solid transparent',
              }}>
              <span style={{ fontSize:'16px' }}>{g.icon}</span>
              <span>{g.label}</span>
            </button>
          ))}
        </div>

        {/* Active group advice */}
        <div className="rounded-xl p-3 animate-fade-in"
          style={{
            background: `${advisory.color}11`,
            border:     `1px solid ${advisory.color}33`,
          }}>
          <p className="text-xs leading-relaxed"
            style={{ color:'#374151' }}>
            {advisory.groups[activeGroup]}
          </p>
        </div>
      </div>

      {/* Mask advisory */}
      <div className="flex items-center gap-3 rounded-xl px-4 py-3"
        style={{
          background: 'rgba(59,130,246,0.08)',
          border:     '1px solid rgba(59,130,246,0.2)',
        }}>
        <span style={{ fontSize:'24px' }}>😷</span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide"
            style={{ color:'#1d4ed8' }}>
            Mask advisory
          </p>
          <p className="text-sm font-bold text-gray-800 mt-0.5">
            {advisory.mask}
          </p>
        </div>
      </div>

    </div>
  )
}