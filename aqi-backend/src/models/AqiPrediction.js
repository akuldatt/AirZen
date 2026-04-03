const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')
const AqiSnapshot = require('./AqiSnapshot')

const AqiPrediction = sequelize.define('AqiPrediction', {
  id:             { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  snapshot_id:    { type: DataTypes.INTEGER, allowNull: true },
  city:           { type: DataTypes.STRING(100), allowNull: false },
  predicted_aqi:  { type: DataTypes.INTEGER, allowNull: false },
  actual_aqi:     { type: DataTypes.INTEGER, allowNull: true },
  category:       { type: DataTypes.STRING(50) },
  color:          { type: DataTypes.STRING(10) },
  temperature:    { type: DataTypes.FLOAT },
  humidity:       { type: DataTypes.FLOAT },
  wind_speed:     { type: DataTypes.FLOAT },
  rainfall_1h:    { type: DataTypes.FLOAT },
  pressure:       { type: DataTypes.FLOAT },
  pm25:           { type: DataTypes.FLOAT },
  pm10:           { type: DataTypes.FLOAT },
  no2:            { type: DataTypes.FLOAT },
  model_version:  { type: DataTypes.STRING(20), defaultValue: '1.0' },
  predicted_at:   { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'aqi_predictions', timestamps: false })

module.exports = AqiPrediction