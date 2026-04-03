import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { getAqiLevel } from '../utils/aqiColor'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const createAqiIcon = (color, aqi) => L.divIcon({
  className: '',
  html: `
    <div style="
      width:  52px;
      height: 52px;
      background: ${color};
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
    ">
      <span style="
        color: white;
        font-size: 13px;
        font-weight: 900;
        line-height: 1;
      ">${aqi}</span>
    </div>
  `,
  iconSize:   [52, 52],
  iconAnchor: [26, 26],
})

function MapUpdater({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.flyTo(center, 12, { duration:1.5 })
  }, [center, map])
  return null
}

export default function AqiMap({ data }) {
  if (!data) return null

  const level  = getAqiLevel(data.aqi)
  const center = [
    data.lat || 28.6139,
    data.lon || 77.2090,
  ]

  return (
    <div className="glass-white rounded-2xl shadow-sm
                    overflow-hidden animate-fade-up"
      style={{ animationDelay:'0.25s' }}>

      {/* Header */}
      <div className="px-5 pt-4 pb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-gray-700">
            Location map
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            AQI marker shows pollution level
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full"
          style={{
            background: `${level.color}22`,
            color:       level.color,
          }}>
          {data.city.includes(',') ? 'Your Location' : data.city}
        </span>
      </div>

      {/* Map */}
      <div style={{ height:'300px' }}>
        <MapContainer
          center={center}
          zoom={12}
          style={{ height:'100%', width:'100%' }}
          zoomControl={true}
          scrollWheelZoom={false}>

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapUpdater center={center} />

          <Marker
            position={center}
            icon={createAqiIcon(level.color, data.aqi)}>
            <Popup>
              <div style={{ textAlign:'center', minWidth:'130px', padding:'4px' }}>
                <p style={{
                  fontWeight: 'bold',
                  fontSize:   '18px',
                  color:       level.color,
                }}>
                  AQI {data.aqi}
                </p>
                <p style={{
                  fontSize:   '12px',
                  fontWeight: 600,
                  color:      level.text,
                  marginTop:  '4px',
                }}>
                  {level.label}
                </p>
                <p style={{
                  fontSize:  '11px',
                  color:     '#9ca3af',
                  marginTop: '4px',
                }}>
                  {data.city.includes(',')
                    ? 'Your Location'
                    : data.city}
                </p>
                <div style={{
                  marginTop:    '8px',
                  padding:      '6px',
                  borderRadius: '8px',
                  background:   `${level.color}15`,
                }}>
                  <p style={{ fontSize:'11px', color:'#6b7280' }}>
                    PM2.5: {data.pollutants?.pm25?.toFixed(1)} μg/m³
                  </p>
                  <p style={{ fontSize:'11px', color:'#6b7280', marginTop:'2px' }}>
                    PM10: {data.pollutants?.pm10?.toFixed(1)} μg/m³
                  </p>
                </div>
              </div>
            </Popup>
          </Marker>

        </MapContainer>
      </div>

      {/* AQI color legend */}
      <div className="px-5 py-3 flex items-center gap-3
                      flex-wrap border-t border-gray-100">
        {[
          { label:'Good',         color:'#00e400' },
          { label:'Moderate',     color:'#e6c800' },
          { label:'Unhealthy',    color:'#ff7e00' },
          { label:'Very Poor',    color:'#ff0000' },
          { label:'Hazardous',    color:'#7e0023' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: l.color }}/>
            <span className="text-xs text-gray-500">{l.label}</span>
          </div>
        ))}
      </div>

    </div>
  )
}