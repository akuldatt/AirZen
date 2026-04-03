import { useState, useEffect, useRef } from 'react'
import { fetchAqiByCity, fetchAqiByCoords } from '../api/aqi.api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getAqiLevel } from '../utils/aqiColor'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import axios from 'axios'

const BASE = import.meta.env.VITE_API_BASE_URL

const CitySearchWithDropdown = ({ onAdd, loading }) => {
  const [input,       setInput]       = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showDrop,    setShowDrop]    = useState(false)
  const [fetching,    setFetching]    = useState(false)
  const debounceRef = useRef(null)
  const wrapperRef  = useRef(null)
  const selectedRef = useRef(false)

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDrop(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (selectedRef.current) { selectedRef.current = false; return }
    if (input.trim().length < 2) {
      setSuggestions([]); setShowDrop(false); return
    }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setFetching(true)
      try {
        const token = localStorage.getItem('aqi_token')
        const res   = await axios.get(
          `${BASE}/aqi/suggestions?q=${encodeURIComponent(input.trim())}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        setSuggestions(res.data.data || [])
        setShowDrop(true)
      } catch { setSuggestions([]) }
      finally { setFetching(false) }
    }, 400)
    return () => clearTimeout(debounceRef.current)
  }, [input])

  const handleSelect = (s) => {
    selectedRef.current = true
    setShowDrop(false)
    setSuggestions([])
    setInput(s.display)
    onAdd(s.display, s.lat, s.lon)
    setTimeout(() => setInput(''), 300)
  }

  const handleSubmit = () => {
    if (!input.trim()) return
    setShowDrop(false)
    onAdd(input.trim(), null, null)
    setInput('')
  }

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <div className="flex items-center gap-2 px-4 py-2.5
                          rounded-xl border border-gray-200 bg-gray-50">
            {fetching
              ? <span className="w-4 h-4 border-2 border-blue-400
                                 border-t-transparent rounded-full
                                 animate-spin flex-shrink-0"/>
              : <span className="text-gray-400 flex-shrink-0">🔍</span>
            }
            <input
              value={input}
              onChange={e => {
                selectedRef.current = false
                setInput(e.target.value)
                if (e.target.value.trim().length < 2) {
                  setSuggestions([]); setShowDrop(false)
                }
              }}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="Search city e.g. Mumbai, Dehradun..."
              className="flex-1 bg-transparent text-sm text-gray-700
                         placeholder-gray-400 focus:outline-none"
            />
            {input && (
              <button
                onClick={() => { setInput(''); setShowDrop(false) }}
                className="text-gray-400 hover:text-gray-600
                           text-xs flex-shrink-0">
                ✕
              </button>
            )}
          </div>

          {/* Dropdown */}
          {showDrop && suggestions.length > 0 && (
            <div
              onMouseDown={e => e.preventDefault()}
              style={{
                position:'absolute', top:'100%', left:0, right:0,
                marginTop:'4px', background:'white', borderRadius:'12px',
                boxShadow:'0 10px 40px rgba(0,0,0,0.15)',
                border:'1px solid #e5e7eb', overflow:'hidden', zIndex:9999,
              }}>
              <div style={{
                padding:'6px 14px', background:'#f9fafb',
                borderBottom:'1px solid #f3f4f6',
                fontSize:'11px', color:'#9ca3af',
              }}>
                {suggestions.length} locations found
              </div>
              <div style={{ maxHeight:'220px', overflowY:'auto' }}>
                {suggestions.map((s, i) => (
                  <div key={i}
                    onMouseDown={() => handleSelect(s)}
                    style={{
                      display:'flex', alignItems:'center', gap:'10px',
                      padding:'10px 14px', cursor:'pointer',
                      borderBottom: i < suggestions.length-1
                        ? '1px solid #f3f4f6' : 'none',
                      background:'white', transition:'background 0.1s',
                    }}
                    onMouseEnter={e =>
                      e.currentTarget.style.background='#eff6ff'}
                    onMouseLeave={e =>
                      e.currentTarget.style.background='white'}>
                    <span>📍</span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{
                        fontSize:'13px', fontWeight:600, color:'#1f2937',
                        overflow:'hidden', textOverflow:'ellipsis',
                        whiteSpace:'nowrap',
                      }}>
                        {s.name}
                        {s.state && (
                          <span style={{ color:'#6b7280', fontWeight:400 }}>
                            , {s.state}
                          </span>
                        )}
                      </p>
                      <p style={{
                        fontSize:'11px', color:'#9ca3af', marginTop:'2px'
                      }}>
                        {s.country}
                        {s.lat && ` · ${s.lat.toFixed(3)}, ${s.lon.toFixed(3)}`}
                      </p>
                    </div>
                    <span style={{
                      fontSize:'11px', color:'#3b82f6',
                      fontWeight:500, flexShrink:0,
                    }}>
                      Add →
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {showDrop && suggestions.length === 0 && !fetching
            && input.trim().length >= 2 && (
            <div style={{
              position:'absolute', top:'100%', left:0, right:0,
              marginTop:'4px', background:'white', borderRadius:'12px',
              boxShadow:'0 10px 40px rgba(0,0,0,0.15)',
              border:'1px solid #e5e7eb', padding:'14px',
              zIndex:9999, textAlign:'center',
            }}>
              <p style={{ fontSize:'13px', color:'#9ca3af' }}>
                No locations found for "{input}"
              </p>
            </div>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!input.trim() || loading}
          className="px-5 py-2.5 text-white rounded-xl text-sm
                     font-semibold disabled:opacity-40 transition-all
                     active:scale-95 shadow-sm"
          style={{ background:'linear-gradient(135deg,#3b82f6,#6366f1)' }}>
          {loading ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 border-2 border-white
                               border-t-transparent rounded-full animate-spin"/>
              Adding...
            </span>
          ) : 'Add'}
        </button>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const level = getAqiLevel(payload[0].value)
  return (
    <div className="bg-white border border-gray-200 rounded-xl
                    px-3 py-2 shadow-lg">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-base font-black" style={{ color: level.color }}>
        AQI {payload[0].value}
      </p>
      <p className="text-xs font-medium" style={{ color: level.text }}>
        {level.label}
      </p>
    </div>
  )
}

export default function ComparePage() {
  const [cities,  setCities]  = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const addCity = async (cityName, lat, lon) => {
    if (cities.find(c =>
      c.city.toLowerCase() === cityName.toLowerCase())) {
      setError('City already added')
      return
    }
    if (cities.length >= 4) {
      setError('Maximum 4 cities allowed')
      return
    }
    setLoading(true)
    setError('')
    try {
      let res
      if (lat && lon) {
        res = await fetchAqiByCoords(lat, lon)
        res = { ...res, city: cityName }
      } else {
        res = await fetchAqiByCity(cityName)
      }
      setCities(prev => [...prev, res])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const removeCity = (cityName) => {
    setCities(prev => prev.filter(c => c.city !== cityName))
    setError('')
  }

  const chartData = cities.map(c => ({
    city: c.city.length > 12 ? c.city.slice(0,12)+'...' : c.city,
    aqi:  c.aqi,
  }))

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="container-main py-6 flex-1">

        {/* Header */}
        <div className="mb-6 animate-fade-up">
          <h1 className="text-2xl font-bold text-gray-800">
            Compare Cities
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Compare AQI across multiple cities side by side
          </p>
        </div>

        {/* Search */}
        <div className="glass-white rounded-2xl p-5 mb-6 animate-fade-up"
          style={{ position:'relative', zIndex:500 }}>
          <p className="text-xs font-bold text-gray-500 uppercase
                        tracking-wide mb-3">
            Add cities to compare (max 4)
          </p>
          <CitySearchWithDropdown onAdd={addCity} loading={loading} />
          {error && (
            <p className="text-xs text-red-500 mt-2">{error}</p>
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            {['Delhi','Mumbai','Bangalore','Chennai',
              'Kolkata','Dehradun'].map(c => (
              <button key={c}
                onClick={() => addCity(c, null, null)}
                disabled={loading}
                className="text-xs px-3 py-1.5 rounded-lg border
                           border-gray-200 text-gray-500
                           hover:bg-blue-50 hover:text-blue-600
                           hover:border-blue-200 transition-all
                           disabled:opacity-40">
                + {c}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {cities.length === 0 && (
          <div className="glass-white rounded-2xl p-12 text-center
                          animate-fade-up">
            <div className="text-5xl mb-4">🏙️</div>
            <p className="text-gray-500 font-semibold">
              Add cities above to compare their AQI
            </p>
            <p className="text-gray-400 text-sm mt-1">
              You can compare up to 4 cities at once
            </p>
          </div>
        )}

        {/* Results */}
        {cities.length > 0 && (
          <>
            {/* City cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              {cities.map((c, i) => {
                const level = getAqiLevel(c.aqi)
                return (
                  <div key={c.city}
                    className="rounded-2xl p-4 animate-fade-up relative"
                    style={{
                      background:     level.bg,
                      border:         `1.5px solid ${level.color}44`,
                      animationDelay: `${i * 0.07}s`,
                    }}>
                    <button onClick={() => removeCity(c.city)}
                      className="absolute top-3 right-3 w-5 h-5
                                 rounded-full bg-white bg-opacity-70
                                 text-gray-400 hover:text-red-500
                                 text-xs flex items-center justify-center
                                 transition-colors">
                      ✕
                    </button>
                    <p className="text-sm font-bold text-gray-700
                                  truncate pr-6">
                      {c.city}
                    </p>
                    <p className="text-3xl font-black mt-2"
                      style={{ color: level.color }}>
                      {c.aqi}
                    </p>
                    <p className="text-xs font-semibold mt-1"
                      style={{ color: level.text }}>
                      {level.label}
                    </p>
                    <div className="mt-3 space-y-1">
                      <p className="text-xs text-gray-500">
                        🌡 {Math.round(c.weather?.temperature||0)}°C
                      </p>
                      <p className="text-xs text-gray-500">
                        💧 {Math.round(c.weather?.humidity||0)}%
                      </p>
                      <p className="text-xs text-gray-500">
                        💨 {c.weather?.wind_speed||0} m/s
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* AQI Bar chart */}
            <div className="glass-white rounded-2xl p-5 mb-4 animate-fade-up">
              <h3 className="text-sm font-bold text-gray-700 mb-4">
                AQI comparison
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}
                  margin={{ top:5, right:20, left:-20, bottom:5 }}>
                  <CartesianGrid strokeDasharray="3 3"
                    stroke="#f0f0f0" vertical={false}/>
                  <XAxis dataKey="city"
                    tick={{ fontSize:12, fill:'#6b7280' }}
                    tickLine={false} axisLine={false}/>
                  <YAxis
                    tick={{ fontSize:11, fill:'#9ca3af' }}
                    tickLine={false} axisLine={false}
                    domain={[0,'auto']}/>
                  <Tooltip content={<CustomTooltip />}/>
                  <Bar dataKey="aqi" radius={[8,8,0,0]} maxBarSize={80}>
                    {chartData.map((entry, i) => {
                      const level = getAqiLevel(entry.aqi)
                      return <Cell key={i} fill={level.color}/>
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pollutant comparison */}
            <div className="glass-white rounded-2xl overflow-hidden
                            animate-fade-up">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-700">
                  Pollutant comparison
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left text-xs font-bold
                                     text-gray-500 uppercase px-5 py-3">
                        Pollutant
                      </th>
                      {cities.map(c => (
                        <th key={c.city}
                          className="text-left text-xs font-bold
                                     text-gray-500 uppercase px-5 py-3">
                          {c.city.length > 10
                            ? c.city.slice(0,10)+'...' : c.city}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { key:'pm25', label:'PM2.5', unit:'μg/m³', safe:12  },
                      { key:'pm10', label:'PM10',  unit:'μg/m³', safe:54  },
                      { key:'no2',  label:'NO₂',   unit:'μg/m³', safe:40  },
                      { key:'so2',  label:'SO₂',   unit:'μg/m³', safe:20  },
                      { key:'co',   label:'CO',    unit:'mg/m³', safe:4   },
                      { key:'o3',   label:'O₃',    unit:'μg/m³', safe:100 },
                    ].map(p => (
                      <tr key={p.key}
                        className="border-t border-gray-50
                                   hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <p className="text-xs font-bold text-gray-600">
                            {p.label}
                          </p>
                          <p className="text-xs text-gray-400">
                            Safe ≤ {p.safe} {p.unit}
                          </p>
                        </td>
                        {cities.map(c => {
                          const val  = c.pollutants?.[p.key] || 0
                          const safe = val <= p.safe
                          return (
                            <td key={c.city} className="px-5 py-3">
                              <span className="text-sm font-bold"
                                style={{ color: safe
                                  ? '#22c55e' : '#ef4444' }}>
                                {val.toFixed(1)}
                              </span>
                              <span className="text-xs text-gray-400 ml-1">
                                {p.unit}
                              </span>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

      </main>
      <Footer />
    </div>
  )
}