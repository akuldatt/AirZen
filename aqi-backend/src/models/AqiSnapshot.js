const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const AqiSnapshot = sequelize.define('AqiSnapshot', {
  id:        { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  city:      { type: DataTypes.STRING(100), allowNull: false },
  lat:       { type: DataTypes.FLOAT, allowNull: true },
  lon:       { type: DataTypes.FLOAT, allowNull: true },
  aqi_value: { type: DataTypes.INTEGER, allowNull: false },
  category:  { type: DataTypes.STRING(50), allowNull: false },
  source:    { type: DataTypes.STRING(30), defaultValue: 'openweathermap' },
}, { tableName: 'aqi_snapshots', timestamps: true })

module.exports = AqiSnapshot