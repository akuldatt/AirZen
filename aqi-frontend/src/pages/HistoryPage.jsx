import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchHistory, fetchHistoryStats } from '../api/aqi.api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getAqiLevel } from '../utils/aqiColor'

export default function HistoryPage() {
  const [cityFilter, setCityFilter] = useState('')
  const [page,       setPage]       = useState(1)

  const { data: statsData } = useQuery({
    queryKey: ['history-stats'],
    queryFn:  fetchHistoryStats,
  })

  const { data, isLoading } = useQuery({
    queryKey: ['history', cityFilter, page],
    queryFn:  () => fetchHistory({
      city:  cityFilter || undefined,
      page,
      limit: 20,
    }),
  })

  const stats   = statsData?.data
  const history = data?.data

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="container-main py-6 flex-1">

        {/* Header */}
        <div className="mb-6 animate-fade-up">
          <h1 className="text-2xl font-bold text-gray-800">
            Search History
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            All your past AQI searches and readings
          </p>
        </div>

        {/* Stats cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label:'Total searches',  value: stats.total_searches,  icon:'🔍' },
              { label:'Unique cities',   value: stats.unique_cities,   icon:'🌆' },
              { label:'Average AQI',     value: Math.round(stats.avg_aqi || 0), icon:'📊' },
              { label:'Most searched',   value: stats.most_searched_city || '—', icon:'⭐' },
            ].map((s, i) => (
              <div key={i}
                className="glass-white rounded-2xl p-4 animate-fade-up"
                style={{ animationDelay:`${i * 0.07}s` }}>
                <div className="text-2xl mb-2">{s.icon}</div>
                <p className="text-xs text-gray-500 font-medium">{s.label}</p>
                <p className="text-lg font-bold text-gray-800 mt-0.5">
                  {s.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Filter */}
        <div className="glass-white rounded-2xl p-4 mb-4 animate-fade-up">
          <div className="flex gap-3">
            <div className="flex-1 flex items-center gap-2 px-4 py-2.5
                            rounded-xl border border-gray-200 bg-gray-50">
              <span className="text-gray-400">🔍</span>
              <input
                value={cityFilter}
                onChange={e => {
                  setCityFilter(e.target.value)
                  setPage(1)
                }}
                placeholder="Filter by city name..."
                className="flex-1 bg-transparent text-sm text-gray-700
                           placeholder-gray-400 focus:outline-none"
              />
              {cityFilter && (
                <button onClick={() => setCityFilter('')}
                  className="text-gray-400 hover:text-gray-600 text-xs">
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* History table */}
        <div className="glass-white rounded-2xl shadow-sm overflow-hidden
                        animate-fade-up">

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-blue-400
                              border-t-transparent rounded-full animate-spin"/>
            </div>
          ) : history?.records?.length === 0 ? (
            <div className="flex flex-col items-center justify-center
                            py-16 gap-3">
              <span style={{ fontSize:'48px' }}>📭</span>
              <p className="text-gray-500 font-medium">No history found</p>
              <p className="text-gray-400 text-sm">
                Search some cities on the dashboard first
              </p>
            </div>
          ) : (
            <>
              {/* Table header */}
              <div className="grid grid-cols-5 gap-4 px-5 py-3
                              border-b border-gray-100 bg-gray-50">
                {['City','Date','AQI','Category','Source'].map(h => (
                  <p key={h} className="text-xs font-bold text-gray-500
                                        uppercase tracking-wide">
                    {h}
                  </p>
                ))}
              </div>

              {/* Table rows */}
              {history?.records?.map((record, i) => {
                const level = getAqiLevel(record.aqi_value)
                return (
                  <div key={record.id}
                    className="grid grid-cols-5 gap-4 px-5 py-4
                               border-b border-gray-50 hover:bg-gray-50
                               transition-colors duration-150 animate-fade-up"
                    style={{ animationDelay:`${i * 0.03}s` }}>
                    <p className="text-sm font-semibold text-gray-700 truncate">
                      {record.city.includes(',')
                        ? 'My Location'
                        : record.city}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(record.createdAt).toLocaleString('en-IN', {
                        dateStyle:'medium', timeStyle:'short',
                      })}
                    </p>
                    <p className="text-sm font-black"
                      style={{ color: level.color }}>
                      {record.aqi_value}
                    </p>
                    <span className="text-xs font-semibold px-2 py-1
                                     rounded-full w-fit h-fit"
                      style={{
                        background: `${level.color}20`,
                        color:       level.color,
                      }}>
                      {record.category}
                    </span>
                    <p className="text-xs text-gray-400 capitalize">
                      {record.source}
                    </p>
                  </div>
                )
              })}

              {/* Pagination */}
              {history?.total_pages > 1 && (
                <div className="flex items-center justify-between
                                px-5 py-4 bg-gray-50">
                  <p className="text-xs text-gray-500">
                    Page {history.page} of {history.total_pages}
                    {' '}· {history.total} total records
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p-1))}
                      disabled={page === 1}
                      className="px-3 py-1.5 text-xs rounded-lg border
                                 border-gray-200 text-gray-600
                                 hover:bg-gray-100 disabled:opacity-40
                                 transition-all">
                      ← Prev
                    </button>
                    <button
                      onClick={() => setPage(p => p+1)}
                      disabled={page === history.total_pages}
                      className="px-3 py-1.5 text-xs rounded-lg border
                                 border-gray-200 text-gray-600
                                 hover:bg-gray-100 disabled:opacity-40
                                 transition-all">
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

      </main>
      <Footer />
    </div>
  )
}