const { getAqiCategory } = require('./aqiCategory')

// Calculate real AQI from PM2.5 concentration (US EPA formula)
// This gives accurate different values per location
const calcAqiFromPm25 = (pm25) => {
  if (pm25 < 0)    return 0
  if (pm25 <= 12)  return Math.round((50/12) * pm25)
  if (pm25 <= 35.4) return Math.round(50 + ((100-50)/(35.4-12.1)) * (pm25-12.1))
  if (pm25 <= 55.4) return Math.round(100 + ((150-100)/(55.4-35.5)) * (pm25-35.5))
  if (pm25 <= 150.4) return Math.round(150 + ((200-150)/(150.4-55.5)) * (pm25-55.5))
  if (pm25 <= 250.4) return Math.round(200 + ((300-200)/(250.4-150.5)) * (pm25-150.5))
  if (pm25 <= 350.4) return Math.round(300 + ((400-300)/(350.4-250.5)) * (pm25-250.5))
  return Math.round(400 + ((500-400)/(500.4-350.5)) * (pm25-350.5))
}

const normalizeOpenWeather = (airData, weatherData, cityName) => {
  const comp = airData.list[0].components
  const w    = weatherData.main

  // Use PM2.5 to calculate real AQI — gives accurate location-specific values
  const pm25 = comp.pm2_5 || 0
  const aqi  = calcAqiFromPm25(pm25)

  const { category, color, bgColor } = getAqiCategory(aqi)

  return {
    city: cityName,
    lat:  airData.coord?.lat,
    lon:  airData.coord?.lon,
    aqi, category, color, bgColor,
    pollutants: {
      pm25: comp.pm2_5 || 0,
      pm10: comp.pm10  || 0,
      no2:  comp.no2   || 0,
      so2:  comp.so2   || 0,
      co:   comp.co    || 0,
      o3:   comp.o3    || 0,
    },
    weather: {
      temperature: w.temp,
      feels_like:  w.feels_like,
      humidity:    w.humidity,
      pressure:    w.pressure,
      wind_speed:  weatherData.wind?.speed   || 0,
      wind_deg:    weatherData.wind?.deg     || 0,
      rainfall_1h: weatherData.rain?.['1h']  || 0,
      visibility:  weatherData.visibility    || 0,
      description: weatherData.weather?.[0]?.description || '',
    },
    source:    'openweathermap',
    fetchedAt: new Date().toISOString(),
    cached:    false,
  }
}

const normalizeAqicn = (data, cityName) => {
  const aqi  = parseInt(data.aqi)
  const { category, color, bgColor } = getAqiCategory(aqi)
  const iaqi = data.iaqi || {}

  return {
    city: cityName || data.city?.name || 'Unknown',
    lat:  data.city?.geo?.[0] || null,
    lon:  data.city?.geo?.[1] || null,
    aqi, category, color, bgColor,
    pollutants: {
      pm25: iaqi.pm25?.v || 0,
      pm10: iaqi.pm10?.v || 0,
      no2:  iaqi.no2?.v  || 0,
      so2:  iaqi.so2?.v  || 0,
      co:   iaqi.co?.v   || 0,
      o3:   iaqi.o3?.v   || 0,
    },
    weather: {
      temperature: iaqi.t?.v || null,
      humidity:    iaqi.h?.v || null,
      wind_speed:  iaqi.w?.v || null,
      pressure:    iaqi.p?.v || null,
      rainfall_1h: iaqi.r?.v || 0,
      wind_deg:    null,
      feels_like:  null,
      visibility:  null,
      description: '',
    },
    source:    'aqicn',
    fetchedAt: new Date().toISOString(),
    cached:    false,
  }
}

module.exports = { normalizeOpenWeather, normalizeAqicn }