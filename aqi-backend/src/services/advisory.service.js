const LEVELS = require('../constants/advisory')

const getAdvisory = (aqi) => {
  if (isNaN(aqi)) {
    throw { status:400, code:'INVALID_AQI', message:'AQI must be a number.' }
  }
  return (
    LEVELS.find(l => aqi >= l.min && aqi <= l.max) ||
    LEVELS[LEVELS.length - 1]
  )
}

module.exports = { getAdvisory }