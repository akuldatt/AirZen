import { useQuery } from '@tanstack/react-query'
import { fetchCityTrend, fetchHistoryByCoords } from '../api/aqi.api'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'
import { getAqiLevel } from '../utils/aqiColor'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const aqi   = payload[0].value
  const level = getAqiLevel(aqi)
  return (
    <div style={{
      background:   'white',
      border:       '1px solid #e5e7eb',
      borderRadius: '12px',
      padding:      '10px 14px',
      boxShadow:    '0 4px 20px rgba(0,0,0,0.1)',
    }}>
      <p style={{ fontSize:'11px', color:'#9ca3af', marginBottom:'4px' }}>
        {label}
      </p>
      <p style={{ fontSize:'16px', fontWeight:800, color: level.color }}>
        AQI {payload[0].value}
      </p>
      <p style={{ fontSize:'11px', fontWeight:600,
                  color: level.text, marginTop:'2px' }}>
        {level.label}
      </p>
    </div>
  )
}

const CustomDot = (props) => {
  const { cx, cy, payload } = props
  const level = getAqiLevel(payload.aqi)
  return (
    <circle cx={cx} cy={cy} r={5}
      fill={level.color} stroke="white" strokeWidth={2}/>
  )
}

export default function TrendChart({ city, coords }) {

  // Use real coords-based history if live location
  const coordsQuery = useQuery({
    queryKey: ['trend-coords', coords?.lat, coords?.lon],
    queryFn:  () => fetchHistoryByCoords(coords.lat, coords.lon),
    enabled:  !!coords,
  })

  // Use city-based history if city search
  const cityQuery = useQuery({
    queryKey: ['trend-city', city],
    queryFn:  () => fetchCityTrend(city, 30),
    enabled:  !!city && !coords,
  })

  const isLoading = coords ? coordsQuery.isLoading : cityQuery.isLoading
  const history   = coords
    ? (coordsQuery.data?.data || [])
    : (cityQuery.data?.data   || [])

  const source = coords ? 'Live location — real sensor data' : city

  if (isLoading) {
    return (
      <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up">
        <h3 className="text-sm font-bold text-gray-700 mb-3">
          AQI trend
        </h3>
        <div className="flex items-center justify-center h-32 gap-3">
          <div className="w-6 h-6 border-2 border-blue-400
                          border-t-transparent rounded-full animate-spin"/>
          <p className="text-sm text-gray-400">
            Fetching real historical data...
          </p>
        </div>
      </div>
    )
  }

  if (!history.length) {
    return (
      <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up"
        style={{ animationDelay:'0.3s' }}>
        <h3 className="text-sm font-bold text-gray-700 mb-3">
          AQI trend
        </h3>
        <div className="h-40 flex flex-col items-center justify-center
                        rounded-xl gap-2"
          style={{ background:'rgba(0,0,0,0.02)' }}>
          <span style={{ fontSize:'32px' }}>📈</span>
          <p className="text-sm text-gray-400 font-medium">
            No trend data available
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up"
      style={{ animationDelay:'0.3s' }}>

      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-bold text-gray-700">
          AQI trend — last 30 days
        </h3>
        <span className="text-xs text-gray-400 font-medium">
          {history.length} data points
        </span>
      </div>

      {/* Source badge */}
      <div className="flex items-center gap-1.5 mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400"/>
        <p className="text-xs text-gray-400">
          {source}
        </p>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={history}
          margin={{ top:10, right:10, left:-20, bottom:0 }}>
          <defs>
            <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"
            vertical={false}/>
          <XAxis dataKey="date"
            tick={{ fontSize:10, fill:'#9ca3af' }}
            tickLine={false} axisLine={false}
            interval={4}
          />
          <YAxis
            tick={{ fontSize:11, fill:'#9ca3af' }}
            tickLine={false} axisLine={false}
            domain={[0,'auto']}/>
          <Tooltip content={<CustomTooltip />}/>
          <ReferenceLine y={50}  stroke="#00e400" strokeDasharray="3 3"
            strokeOpacity={0.5}
            label={{ value:'G', position:'right',
                     fontSize:9, fill:'#00e400' }}/>
          <ReferenceLine y={100} stroke="#e6c800" strokeDasharray="3 3"
            strokeOpacity={0.5}
            label={{ value:'M', position:'right',
                     fontSize:9, fill:'#e6c800' }}/>
          <ReferenceLine y={150} stroke="#ff7e00" strokeDasharray="3 3"
            strokeOpacity={0.5}
            label={{ value:'P', position:'right',
                     fontSize:9, fill:'#ff7e00' }}/>
          <ReferenceLine y={200} stroke="#ff0000" strokeDasharray="3 3"
            strokeOpacity={0.5}
            label={{ value:'B', position:'right',
                     fontSize:9, fill:'#ff0000' }}/>
          <Area type="monotone" dataKey="aqi"
            stroke="#3b82f6" strokeWidth={2.5}
            fill="url(#aqiGradient)"
            dot={<CustomDot />}
            activeDot={{ r:7, strokeWidth:0, fill:'#3b82f6' }}
          />
        </AreaChart>
      </ResponsiveContainer>

      <div className="flex gap-3 mt-2 flex-wrap">
        {[
          { label:'Good ≤50',      color:'#00e400' },
          { label:'Moderate ≤100', color:'#e6c800' },
          { label:'Poor ≤150',     color:'#ff7e00' },
          { label:'Bad ≤200',      color:'#ff0000' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full"
              style={{ background:l.color }}/>
            <span className="text-xs text-gray-400">{l.label}</span>
          </div>
        ))}
      </div>

    </div>
  )
}