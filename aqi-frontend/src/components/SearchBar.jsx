import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const BASE = import.meta.env.VITE_API_BASE_URL

export default function SearchBar({
  onCitySearch,
  onCoordsSearch,
  onLiveLocation,
  gpsLoading,
  gpsError,
  onRetryGps,
  hasSearched,
}) {
  const [input,       setInput]       = useState('')
  const [focused,     setFocused]     = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [showDrop,    setShowDrop]    = useState(false)
  const [loadingSug,  setLoadingSug]  = useState(false)
  const debounceRef = useRef(null)
  const wrapperRef  = useRef(null)
  const inputRef    = useRef(null)
  const selectedRef = useRef(false)

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDrop(false)
        setFocused(false)
        setSuggestions([])
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (selectedRef.current) {
      selectedRef.current = false
      return
    }
    if (input.trim().length < 2) {
      setSuggestions([])
      setShowDrop(false)
      return
    }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setLoadingSug(true)
      try {
        const token = localStorage.getItem('aqi_token')
        const res   = await axios.get(
          `${BASE}/aqi/suggestions?q=${encodeURIComponent(input.trim())}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        if (!selectedRef.current) {
          setSuggestions(res.data.data || [])
          setShowDrop(true)
        }
      } catch {
        setSuggestions([])
        setShowDrop(false)
      } finally {
        setLoadingSug(false)
      }
    }, 400)
    return () => clearTimeout(debounceRef.current)
  }, [input])

  const handleSelect = (suggestion) => {
  selectedRef.current = true
  setShowDrop(false)
  setSuggestions([])
  setFocused(false)
  setInput(suggestion.display)
  if (inputRef.current) inputRef.current.blur()
  // Pass coords directly for accurate AQI
  if (suggestion.lat && suggestion.lon) {
    onCoordsSearch(suggestion.lat, suggestion.lon, suggestion.display)
  } else {
    onCitySearch(suggestion.display)
  }
}

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    setShowDrop(false)
    setSuggestions([])
    onCitySearch(trimmed)
  }

  const handleClear = () => {
    setInput('')
    setSuggestions([])
    setShowDrop(false)
    selectedRef.current = false
    if (inputRef.current) inputRef.current.focus()
  }

  const handleLiveLocation = () => {
    setInput('')
    setSuggestions([])
    setShowDrop(false)
    onLiveLocation()
  }

  return (
    <div
      ref={wrapperRef}
      className="glass-white rounded-2xl shadow-sm p-4 animate-fade-up"
      style={{ position:'relative', zIndex:500 }}>

      {/* Top row — GPS status + Live location button */}
      <div className="flex items-center justify-between mb-3 px-1">

        {/* GPS status */}
        <div className="flex items-center gap-2">
          {gpsLoading ? (
            <>
              <span className="w-2 h-2 rounded-full bg-blue-400
                               animate-pulse-dot flex-shrink-0"/>
              <span className="text-xs text-blue-500 font-medium">
                Detecting location...
              </span>
            </>
          ) : gpsError ? (
            <>
              <span className="w-2 h-2 rounded-full bg-red-400
                               flex-shrink-0"/>
              <span className="text-xs text-red-500">{gpsError}</span>
              <button onClick={onRetryGps}
                className="text-xs text-blue-500 hover:underline
                           font-medium ml-1">
                Retry
              </button>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-green-400
                               flex-shrink-0"/>
              <span className="text-xs text-green-600 font-medium">
                Live location detected
              </span>
            </>
          )}
        </div>

        {/* Live location button — shows after city search */}
        {hasSearched && !gpsError && (
          <button
            onClick={handleLiveLocation}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5
                       rounded-lg font-semibold transition-all duration-200
                       animate-fade-in"
            style={{
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              color:      'white',
              border:     'none',
            }}>
            <svg width="12" height="12" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
              <path d="M12 8a4 4 0 100 8 4 4 0 000-8z"/>
            </svg>
            My Location
          </button>
        )}

      </div>

      {/* Divider */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-px bg-gray-200"/>
        <span className="text-xs text-gray-400">search by city</span>
        <div className="flex-1 h-px bg-gray-200"/>
      </div>

      {/* Search input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1 relative">

          <div className={`flex items-center gap-2 px-4 py-3
                           rounded-xl border transition-all duration-200
                           bg-gray-50
                           ${focused
                             ? 'border-blue-400 bg-white ring-2 ring-blue-100'
                             : 'border-gray-200'}`}>
            {loadingSug
              ? <span className="w-4 h-4 border-2 border-blue-400
                                 border-t-transparent rounded-full
                                 animate-spin flex-shrink-0"/>
              : <span className="text-gray-400 text-sm flex-shrink-0">
                  🔍
                </span>
            }
            <input
              ref={inputRef}
              value={input}
              onChange={e => {
                selectedRef.current = false
                setInput(e.target.value)
                if (e.target.value.trim().length < 2) {
                  setShowDrop(false)
                  setSuggestions([])
                }
              }}
              onFocus={() => {
                setFocused(true)
                if (suggestions.length > 0 && !selectedRef.current) {
                  setShowDrop(true)
                }
              }}
              onBlur={() => setFocused(false)}
              onKeyDown={e => {
                if (e.key === 'Escape') {
                  setShowDrop(false)
                  setSuggestions([])
                }
              }}
              placeholder="Delhi, Dehradun, Mumbai..."
              className="flex-1 bg-transparent text-sm text-gray-800
                         placeholder-gray-400 focus:outline-none"
            />
            {input && (
              <button type="button" onClick={handleClear}
                className="text-gray-400 hover:text-gray-600
                           transition-colors text-xs flex-shrink-0">
                ✕
              </button>
            )}
          </div>

          {/* Dropdown */}
          {showDrop && suggestions.length > 0 && (
            <div
              style={{
                position:     'absolute',
                top:          '100%',
                left:         0,
                right:        0,
                marginTop:    '4px',
                background:   'white',
                borderRadius: '12px',
                boxShadow:    '0 10px 40px rgba(0,0,0,0.15)',
                border:       '1px solid #e5e7eb',
                overflow:     'hidden',
                zIndex:       9999,
              }}>
              <div style={{
                padding:      '8px 16px',
                borderBottom: '1px solid #f3f4f6',
                background:   '#f9fafb',
              }}>
                <p style={{ fontSize:'11px', color:'#9ca3af', fontWeight:500 }}>
                  {suggestions.length} locations found
                </p>
              </div>
              <div style={{ maxHeight:'260px', overflowY:'auto' }}>
                {suggestions.map((s, i) => (
                  <div
                    key={i}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      handleSelect(s)
                    }}
                    style={{
                      display:      'flex',
                      alignItems:   'flex-start',
                      gap:          '12px',
                      padding:      '12px 16px',
                      cursor:       'pointer',
                      borderBottom: i < suggestions.length - 1
                        ? '1px solid #f3f4f6' : 'none',
                      background:   'white',
                      transition:   'background 0.1s',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = '#eff6ff'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'white'
                    }}>
                    <span style={{ fontSize:'16px', flexShrink:0,
                                   marginTop:'2px' }}>
                      📍
                    </span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{
                        fontSize:     '13px',
                        fontWeight:   600,
                        color:        '#1f2937',
                        overflow:     'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace:   'nowrap',
                      }}>
                        {s.name}
                        {s.state && (
                          <span style={{ color:'#6b7280', fontWeight:400 }}>
                            , {s.state}
                          </span>
                        )}
                      </p>
                      <p style={{
                        fontSize:  '11px',
                        color:     '#9ca3af',
                        marginTop: '2px',
                      }}>
                        {s.country}
                        {s.lat && ` · ${s.lat.toFixed(4)},
                          ${s.lon.toFixed(4)}`}
                      </p>
                    </div>
                    <span style={{
                      fontSize:   '11px',
                      color:      '#3b82f6',
                      flexShrink: 0,
                      marginTop:  '3px',
                      fontWeight: 500,
                    }}>
                      Select →
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {showDrop && suggestions.length === 0
            && !loadingSug && input.trim().length >= 2 && (
            <div style={{
              position:     'absolute',
              top:          '100%',
              left:         0,
              right:        0,
              marginTop:    '4px',
              background:   'white',
              borderRadius: '12px',
              boxShadow:    '0 10px 40px rgba(0,0,0,0.15)',
              border:       '1px solid #e5e7eb',
              padding:      '16px',
              zIndex:       9999,
              textAlign:    'center',
            }}>
              <p style={{ fontSize:'13px', color:'#9ca3af' }}>
                No locations found for "{input}"
              </p>
              <p style={{ fontSize:'11px', color:'#d1d5db', marginTop:'4px' }}>
                Try a different spelling or nearby city
              </p>
            </div>
          )}

        </div>

        <button type="submit" disabled={!input.trim()}
          className="px-5 py-3 text-white rounded-xl text-sm
                     font-semibold active:scale-95
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all duration-200 shadow-sm hover:shadow-md"
          style={{ background:'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
          Search
        </button>
      </form>

    </div>
  )
}