import { useEffect, useState } from 'react'
import { getAqiLevel } from '../utils/aqiColor'

export default function AqiAlert({ aqiData }) {
  const [dismissed,    setDismissed]    = useState(false)
  const [notifGranted, setNotifGranted] = useState(false)

  const level = aqiData ? getAqiLevel(aqiData.aqi) : null

  // Only show alert if AQI > 150
  const shouldAlert = aqiData && aqiData.aqi > 150

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        setNotifGranted(true)
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(perm => {
          setNotifGranted(perm === 'granted')
        })
      }
    }
  }, [])

  // Send browser notification when AQI is dangerous
  useEffect(() => {
    if (!aqiData || !shouldAlert || !notifGranted) return

    const lastNotif = localStorage.getItem('last_aqi_notif')
    const now       = Date.now()

    // Only notify once every 30 minutes
    if (lastNotif && now - parseInt(lastNotif) < 30 * 60 * 1000) return

    const notif = new Notification('⚠️ AirZen Air Quality Alert', {
      body: `AQI is ${aqiData.aqi} (${level.label}) in ${
        aqiData.city.includes(',') ? 'Your Location' : aqiData.city
      }. Take precautions!`,
      icon: '/favicon.ico',
    })

    localStorage.setItem('last_aqi_notif', String(now))

    // Auto close after 5 seconds
    setTimeout(() => notif.close(), 5000)

  }, [aqiData?.aqi, notifGranted])

  // Reset dismissed when city changes
  useEffect(() => {
    setDismissed(false)
  }, [aqiData?.city])

  if (!shouldAlert || dismissed || !aqiData) return null

  const alertConfig = {
    151: {
      icon:    '⚠️',
      title:   'Unhealthy Air Quality',
      message: 'Air quality is unhealthy. Sensitive groups should avoid outdoor activities.',
      bg:      'rgba(239,68,68,0.08)',
      border:  'rgba(239,68,68,0.3)',
      color:   '#dc2626',
    },
    201: {
      icon:    '🚨',
      title:   'Very Unhealthy Air Quality',
      message: 'Air quality is very unhealthy. Everyone should avoid outdoor activities.',
      bg:      'rgba(143,63,151,0.08)',
      border:  'rgba(143,63,151,0.3)',
      color:   '#8f3f97',
    },
    301: {
      icon:    '☠️',
      title:   'Hazardous Air Quality',
      message: 'HAZARDOUS! Everyone must stay indoors. Wear N95 mask if going outside.',
      bg:      'rgba(126,0,35,0.1)',
      border:  'rgba(126,0,35,0.4)',
      color:   '#7e0023',
    },
  }

  const config = aqiData.aqi >= 301
    ? alertConfig[301]
    : aqiData.aqi >= 201
    ? alertConfig[201]
    : alertConfig[151]

  return (
    <div className="rounded-2xl p-4 animate-fade-up animate-shake mb-0"
      style={{
        background: config.bg,
        border:     `1.5px solid ${config.border}`,
      }}>

      <div className="flex items-start gap-3">

        {/* Icon */}
        <div className="flex-shrink-0 text-2xl mt-0.5">
          {config.icon}
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm font-bold" style={{ color: config.color }}>
              {config.title}
            </p>
            <span className="text-xs font-black px-2 py-0.5 rounded-full
                             text-white"
              style={{ background: config.color }}>
              AQI {aqiData.aqi}
            </span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            {config.message}
          </p>

          {/* Quick tips */}
          <div className="flex flex-wrap gap-2 mt-2">
            {[
              '😷 Wear N95',
              '🏠 Stay indoors',
              '🪟 Close windows',
              '🌬️ Use air purifier',
            ].map(tip => (
              <span key={tip}
                className="text-xs px-2 py-1 rounded-lg font-medium"
                style={{
                  background: `${config.color}15`,
                  color:       config.color,
                }}>
                {tip}
              </span>
            ))}
          </div>
        </div>

        {/* Dismiss button */}
        <button
          onClick={() => setDismissed(true)}
          className="flex-shrink-0 w-6 h-6 rounded-full flex items-center
                     justify-center text-gray-400 hover:text-gray-600
                     hover:bg-gray-100 transition-all text-xs mt-0.5">
          ✕
        </button>

      </div>

    </div>
  )
}