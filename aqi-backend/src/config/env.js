require('dotenv').config()

const required = [
  'PORT', 'DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD',
  'OPENWEATHER_API_KEY', 'AQICN_API_KEY',
  'JWT_SECRET', 'JWT_EXPIRES_IN'
]

required.forEach(k => {
  if (!process.env[k]) throw new Error(`Missing env var: ${k}`)
})

module.exports = {
  port:           process.env.PORT || 5000,
  nodeEnv:        process.env.NODE_ENV || 'development',
  db: {
    host:         process.env.DB_HOST,
    port:         process.env.DB_PORT || 3306,
    name:         process.env.DB_NAME,
    user:         process.env.DB_USER,
    password:     process.env.DB_PASSWORD,
  },
  openWeatherKey: process.env.OPENWEATHER_API_KEY,
  aqicnKey:       process.env.AQICN_API_KEY,
  cacheTTL:       parseInt(process.env.CACHE_TTL) || 300,
  jwtSecret:      process.env.JWT_SECRET,
  jwtExpiresIn:   process.env.JWT_EXPIRES_IN,
}