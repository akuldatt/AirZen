const { getAqiByCity, getAqiByCoords } = require('../services/aqiProvider.service')
const SearchLog = require('../models/SearchLog')
const crypto    = require('crypto')
const axios     = require('axios')
const { openWeatherKey } = require('../config/env')

exports.fetchByCity = async (req, res, next) => {
  try {
    const city   = req.query.name.trim()
    const result = await getAqiByCity(city)
    const ipHash = crypto
      .createHash('sha256')
      .update(req.ip || '')
      .digest('hex')
    SearchLog.create({ city, ip_hash:ipHash }).catch(() => {})
    res.json({ success:true, data:result })
  } catch (err) {
    next(err)
  }
}

exports.fetchByCoords = async (req, res, next) => {
  try {
    const result = await getAqiByCoords(
      parseFloat(req.query.lat),
      parseFloat(req.query.lon)
    )
    res.json({ success:true, data:result })
  } catch (err) {
    next(err)
  }
}

exports.fetchSuggestions = async (req, res, next) => {
  try {
    const q = req.query.q.trim()

    // Search with original query
    const [res1, res2] = await Promise.allSettled([
      axios.get(
        `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=10&appid=${openWeatherKey}`,
        { timeout: 5000 }
      ),
      // Also search with India appended for better local results
      axios.get(
        `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q + ',IN')}&limit=10&appid=${openWeatherKey}`,
        { timeout: 5000 }
      ),
    ])

    const results1 = res1.status === 'fulfilled' ? res1.value.data : []
    const results2 = res2.status === 'fulfilled' ? res2.value.data : []

    // Merge and deduplicate by lat/lon
    const all  = [...results1, ...results2]
    const seen = new Set()
    const unique = all.filter(item => {
      const key = `${item.lat.toFixed(3)},${item.lon.toFixed(3)}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })

    const suggestions = unique.map(item => ({
      name:    item.name,
      state:   item.state   || '',
      country: item.country || '',
      lat:     item.lat,
      lon:     item.lon,
      display: item.state
        ? `${item.name}, ${item.state}`
        : item.name,
    }))

    res.json({ success:true, data:suggestions })
  } catch (err) {
    next(err)
  }
}
exports.fetchHistoryByCoords = async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat)
    const lon = parseFloat(req.query.lon)

    // Fetch last 30 days of hourly air quality from Open-Meteo (FREE)
    const endDate   = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 30)

    const formatDate = (d) => d.toISOString().slice(0, 10)

    const url = `https://air-quality-api.open-meteo.com/v1/air-quality` +
      `?latitude=${lat}&longitude=${lon}` +
      `&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone` +
      `&start_date=${formatDate(startDate)}` +
      `&end_date=${formatDate(endDate)}`

    const { data } = await axios.get(url, { timeout: 10000 })

    // Process hourly data into daily averages
    const hourly   = data.hourly
    const times    = hourly.time
    const pm25arr  = hourly.pm2_5      || []
    const pm10arr  = hourly.pm10       || []
    const no2arr   = hourly.nitrogen_dioxide || []
    const o3arr    = hourly.ozone      || []

    // Group by date and calculate daily averages
    const daily = {}
    times.forEach((time, i) => {
      const date = time.slice(0, 10)
      if (!daily[date]) {
        daily[date] = { pm25:[], pm10:[], no2:[], o3:[] }
      }
      if (pm25arr[i] != null) daily[date].pm25.push(pm25arr[i])
      if (pm10arr[i] != null) daily[date].pm10.push(pm10arr[i])
      if (no2arr[i]  != null) daily[date].no2.push(no2arr[i])
      if (o3arr[i]   != null) daily[date].o3.push(o3arr[i])
    })

    // Calculate AQI from PM2.5 for each day
    const calcAqi = (pm25) => {
      if (pm25 <= 12)   return Math.round((50/12) * pm25)
      if (pm25 <= 35.4) return Math.round(50  + ((100-50) /(35.4-12.1))  * (pm25-12.1))
      if (pm25 <= 55.4) return Math.round(100 + ((150-100)/(55.4-35.5))  * (pm25-35.5))
      if (pm25 <= 150.4)return Math.round(150 + ((200-150)/(150.4-55.5)) * (pm25-55.5))
      if (pm25 <= 250.4)return Math.round(200 + ((300-200)/(250.4-150.5))* (pm25-150.5))
      return Math.round(300 + ((400-300)/(350.4-250.5)) * (pm25-250.5))
    }

    const avg = (arr) => arr.length
      ? arr.reduce((a,b) => a+b, 0) / arr.length
      : 0

    const result = Object.entries(daily).map(([date, vals]) => {
      const avgPm25 = avg(vals.pm25)
      const aqi     = calcAqi(avgPm25)
      return {
        date:    new Date(date).toLocaleDateString('en-IN', {
          day:'2-digit', month:'short'
        }),
        rawDate: date,
        aqi,
        pm25:    Math.round(avgPm25 * 10) / 10,
        pm10:    Math.round(avg(vals.pm10) * 10) / 10,
        no2:     Math.round(avg(vals.no2)  * 10) / 10,
        o3:      Math.round(avg(vals.o3)   * 10) / 10,
      }
    }).sort((a,b) => a.rawDate.localeCompare(b.rawDate))

    res.json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}
 
  
