const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')
const AqiSnapshot = require('./AqiSnapshot')

const WeatherData = sequelize.define('WeatherData', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  snapshot_id: { type: DataTypes.INTEGER, allowNull: false },
  temperature: { type: DataTypes.FLOAT },
  feels_like:  { type: DataTypes.FLOAT },
  humidity:    { type: DataTypes.FLOAT },
  wind_speed:  { type: DataTypes.FLOAT },
  wind_deg:    { type: DataTypes.FLOAT },
  rainfall_1h: { type: DataTypes.FLOAT, defaultValue: 0 },
  pressure:    { type: DataTypes.FLOAT },
  visibility:  { type: DataTypes.INTEGER },
  description: { type: DataTypes.STRING(100) },
}, { tableName: 'weather_data', timestamps: true })

AqiSnapshot.hasOne(WeatherData,    { foreignKey: 'snapshot_id', onDelete: 'CASCADE' })
WeatherData.belongsTo(AqiSnapshot, { foreignKey: 'snapshot_id' })

module.exports = WeatherData