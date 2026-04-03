const axios   = require('axios')
const cache   = require('../config/cache')
const { openWeatherKey, aqicnKey } = require('../config/env')
const { normalizeOpenWeather, normalizeAqicn } = require('../utils/aqiNormalizer')
const { AqiSnapshot, WeatherData, PollutantData } = require('../models')

const OWM  = 'https://api.openweathermap.org'
const WAQI = 'https://api.waqi.info'

const getCoords = async (city) => {
  const { data } = await axios.get(
    `${OWM}/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${openWeatherKey}`,
    { timeout: 8000 }
  )
  if (!data.length) {
    throw { status:404, code:'CITY_NOT_FOUND', message:`City "${city}" not found.` }
  }
  return { lat:data[0].lat, lon:data[0].lon, name:data[0].name }
}

const fromOWM = async (lat, lon, name) => {
  const [air, wx] = await Promise.all([
    axios.get(`${OWM}/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${openWeatherKey}`, { timeout:8000 }),
    axios.get(`${OWM}/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${openWeatherKey}`, { timeout:8000 }),
  ])
  return normalizeOpenWeather(air.data, wx.data, name)
}

const fromAqicn = async (city) => {
  const { data } = await axios.get(
    `${WAQI}/feed/${encodeURIComponent(city)}/?token=${aqicnKey}`,
    { timeout:8000 }
  )
  if (data.status !== 'ok') {
    throw { status:404, code:'CITY_NOT_FOUND', message:`No data for "${city}"` }
  }
  return normalizeAqicn(data.data, city)
}

const fromAqicnCoords = async (lat, lon) => {
  const { data } = await axios.get(
    `${WAQI}/feed/geo:${lat};${lon}/?token=${aqicnKey}`,
    { timeout:8000 }
  )
  if (data.status !== 'ok') {
    throw { status:404, code:'NOT_FOUND', message:'No AQI data for this location.' }
  }
  return normalizeAqicn(data.data, `${lat},${lon}`)
}

const saveSnapshot = async (n) => {
  const snap = await AqiSnapshot.create({
    city:      n.city,
    lat:       n.lat,
    lon:       n.lon,
    aqi_value: n.aqi,
    category:  n.category,
    source:    n.source,
  })
  await Promise.all([
    WeatherData.create({ snapshot_id:snap.id, ...n.weather }),
    PollutantData.create({ snapshot_id:snap.id, ...n.pollutants }),
  ])
}

const getAqiByCity = async (city) => {
  const key    = `aqi:city:${city.toLowerCase().trim()}`
  const cached = cache.get(key)
  if (cached) return { ...cached, cached:true }

  let result
  try {
    // Try AQICN first — uses real CPCB sensors for India
    result = await fromAqicn(city)
    console.log(`[AQICN] Fetched real AQI for ${city}`)
  } catch {
    try {
      // Fall back to OpenWeatherMap
      const { lat, lon, name } = await getCoords(city)
      result = await fromOWM(lat, lon, name)
      console.log(`[OWM] Fallback AQI for ${city}`)
    } catch {
      throw { status:503, code:'UNAVAILABLE',
        message:`Could not fetch AQI for "${city}".` }
    }
  }

  cache.set(key, result)
  saveSnapshot(result).catch(console.error)
  return result
}

const getAqiByCoords = async (lat, lon) => {
  const key    = `aqi:coords:${(+lat).toFixed(2)}:${(+lon).toFixed(2)}`
  const cached = cache.get(key)
  if (cached) return { ...cached, cached:true }

  let result
  try {
    // Try AQICN first for real sensor data
    result = await fromAqicnCoords(lat, lon)
    console.log(`[AQICN] Fetched real AQI for coords`)
  } catch {
    try {
      result = await fromOWM(lat, lon, `${lat},${lon}`)
      console.log(`[OWM] Fallback AQI for coords`)
    } catch {
      throw { status:503, code:'UNAVAILABLE',
        message:'Could not fetch AQI for this location.' }
    }
  }

  cache.set(key, result)
  saveSnapshot(result).catch(console.error)
  return result
}

module.exports = { getAqiByCity, getAqiByCoords }