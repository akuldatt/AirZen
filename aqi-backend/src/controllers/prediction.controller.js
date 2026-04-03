const axios         = require('axios')
const { AqiPrediction } = require('../models')

const ML_BASE = 'http://localhost:5001'

// POST /api/predictions/predict
exports.predict = async (req, res, next) => {
  try {
    const { city, ...weatherData } = req.body

    // Call Python ML service
    const { data } = await axios.post(
      `${ML_BASE}/predict`,
      weatherData,
      { timeout: 10000 }
    )

    if (!data.success) {
      return res.status(400).json({
        success: false,
        error: { message: data.error || 'Prediction failed' }
      })
    }

    // Save prediction to MySQL
    await AqiPrediction.create({
      city:          city || 'Unknown',
      predicted_aqi: data.predicted,
      category:      data.category,
      color:         data.color,
      temperature:   weatherData.temperature,
      humidity:      weatherData.humidity,
      wind_speed:    weatherData.wind_speed,
      rainfall_1h:   weatherData.rainfall_1h,
      pressure:      weatherData.pressure,
      pm25:          weatherData.pm25,
      pm10:          weatherData.pm10,
      no2:           weatherData.no2,
    })

    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

// GET /api/predictions/history
exports.getPredictionHistory = async (req, res, next) => {
  try {
    const { city, limit = 50 } = req.query

    const where = city ? { city } : {}

    const predictions = await AqiPrediction.findAll({
      where,
      order:  [['predicted_at', 'DESC']],
      limit:  parseInt(limit),
    })

    res.json({ success: true, data: predictions })
  } catch (err) {
    next(err)
  }
}

// GET /api/predictions/stats
exports.getPredictionStats = async (req, res, next) => {
  try {
    const { sequelize } = require('../config/db')
    const { QueryTypes } = require('sequelize')

    const stats = await sequelize.query(`
      SELECT
        COUNT(*)                    AS total_predictions,
        AVG(predicted_aqi)          AS avg_predicted_aqi,
        MAX(predicted_aqi)          AS max_predicted_aqi,
        MIN(predicted_aqi)          AS min_predicted_aqi,
        COUNT(DISTINCT city)        AS unique_cities
      FROM aqi_predictions
    `, { type: QueryTypes.SELECT })

    const topCities = await sequelize.query(`
      SELECT city, COUNT(*) as count
      FROM aqi_predictions
      GROUP BY city
      ORDER BY count DESC
      LIMIT 5
    `, { type: QueryTypes.SELECT })

    res.json({
      success: true,
      data: {
        ...stats[0],
        top_cities: topCities,
      }
    })
  } catch (err) {
    next(err)
  }
}