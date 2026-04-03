import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { fetchHistoryStats, fetchHistoryCities } from '../api/aqi.api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getAqiLevel } from '../utils/aqiColor'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate         = useNavigate()

  const { data: statsData } = useQuery({
    queryKey: ['history-stats'],
    queryFn:  fetchHistoryStats,
  })

  const { data: citiesData } = useQuery({
    queryKey: ['history-cities'],
    queryFn:  fetchHistoryCities,
  })

  const stats  = statsData?.data
  const cities = citiesData?.data || []

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="container-main py-6 flex-1">

        {/* Header */}
        <div className="mb-6 animate-fade-up">
          <h1 className="text-2xl font-bold text-gray-800">Profile</h1>
          <p className="text-sm text-gray-500 mt-1">
            Your account details and activity summary
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Left — User card */}
          <div className="lg:col-span-1 space-y-4">

            {/* Avatar card */}
            <div className="glass-white rounded-2xl p-6 text-center
                            animate-fade-up">
              <div className="w-20 h-20 rounded-full flex items-center
                              justify-center text-white text-3xl font-black
                              mx-auto shadow-lg mb-4"
                style={{ background:'linear-gradient(135deg,#3b82f6,#6366f1)' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-lg font-bold text-gray-800">
                {user?.name}
              </h2>
              <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
              <div className="mt-3 inline-flex items-center gap-1.5
                              px-3 py-1.5 rounded-full text-xs font-medium"
                style={{ background:'rgba(34,197,94,0.1)', color:'#16a34a' }}>
                <span className="w-1.5 h-1.5 rounded-full bg-green-400"/>
                Active user
              </div>
            </div>

            {/* Account info */}
            <div className="glass-white rounded-2xl p-5 animate-fade-up"
              style={{ animationDelay:'0.1s' }}>
              <h3 className="text-sm font-bold text-gray-700 mb-4">
                Account details
              </h3>
              <div className="space-y-3">
                {[
                  { label:'Full name', value: user?.name     },
                  { label:'Email',     value: user?.email    },
                  { label:'User ID',   value: `#${user?.id}` },
                  { label:'Account',   value: 'Standard'     },
                ].map((item, i) => (
                  <div key={i}
                    className="flex justify-between items-center py-2
                               border-b border-gray-100 last:border-0">
                    <span className="text-xs text-gray-500 font-medium">
                      {item.label}
                    </span>
                    <span className="text-xs font-semibold text-gray-700">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Logout */}
            <button onClick={handleLogout}
              className="w-full py-3 rounded-2xl text-sm font-semibold
                         text-red-500 border border-red-200
                         hover:bg-red-50 transition-all duration-200
                         animate-fade-up glass-white"
              style={{ animationDelay:'0.2s' }}>
              Logout from AirZen
            </button>

          </div>

          {/* Right — Stats */}
          <div className="lg:col-span-2 space-y-4">

            {/* Activity stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3
                            animate-fade-up">
              {[
                { label:'Total searches',  value: stats?.total_searches||0,
                  icon:'🔍', color:'#3b82f6' },
                { label:'Cities explored', value: stats?.unique_cities||0,
                  icon:'🌆', color:'#22c55e' },
                { label:'Avg AQI',
                  value: Math.round(stats?.avg_aqi||0),
                  icon:'📊', color:'#f59e0b' },
                { label:'Best AQI found',  value: stats?.best_aqi||0,
                  icon:'😊', color:'#22c55e' },
                { label:'Worst AQI found', value: stats?.worst_aqi||0,
                  icon:'😷', color:'#ef4444' },
                { label:'Most searched',
                  value: stats?.most_searched_city||'—',
                  icon:'⭐', color:'#8b5cf6' },
              ].map((s, i) => (
                <div key={i}
                  className="glass-white rounded-2xl p-4 animate-fade-up"
                  style={{ animationDelay:`${i * 0.05}s` }}>
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <p className="text-xs text-gray-500">{s.label}</p>
                  <p className="text-lg font-bold mt-0.5"
                    style={{ color: s.color }}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Top searched cities */}
            <div className="glass-white rounded-2xl p-5 animate-fade-up"
              style={{ animationDelay:'0.2s' }}>
              <h3 className="text-sm font-bold text-gray-700 mb-4">
                Your most searched cities
              </h3>
              {cities.length === 0 ? (
                <div className="flex flex-col items-center justify-center
                                py-8 gap-2">
                  <span style={{ fontSize:'32px' }}>🏙️</span>
                  <p className="text-sm text-gray-400">
                    No city data yet — start searching!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cities.slice(0,8).map((city, i) => {
                    const level  = getAqiLevel(Math.round(city.avg_aqi))
                    const maxVal = cities[0]?.total_searches || 1
                    const pct    = (city.total_searches / maxVal) * 100

                    return (
                      <div key={i} className="animate-fade-up"
                        style={{ animationDelay:`${i * 0.05}s` }}>
                        <div className="flex justify-between
                                        items-center mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold
                                             text-gray-500 w-5 text-center">
                              {i + 1}
                            </span>
                            <span className="text-sm font-semibold
                                             text-gray-700">
                              {city.city}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-400">
                              {city.total_searches} searches
                            </span>
                            <span className="text-xs font-bold px-2
                                             py-0.5 rounded-full"
                              style={{
                                background: `${level.color}20`,
                                color:       level.color,
                              }}>
                              Avg {Math.round(city.avg_aqi)}
                            </span>
                          </div>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full
                                        overflow-hidden">
                          <div className="h-full rounded-full
                                          transition-all duration-1000"
                            style={{
                              width:      `${pct}%`,
                              background: level.color,
                            }}/>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

          </div>
        </div>

      </main>
      <Footer />
    </div>
  )
}