const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')
const AqiSnapshot = require('./AqiSnapshot')

const PollutantData = sequelize.define('PollutantData', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  snapshot_id: { type: DataTypes.INTEGER, allowNull: false },
  pm25: { type: DataTypes.FLOAT },
  pm10: { type: DataTypes.FLOAT },
  no2:  { type: DataTypes.FLOAT },
  so2:  { type: DataTypes.FLOAT },
  co:   { type: DataTypes.FLOAT },
  o3:   { type: DataTypes.FLOAT },
}, { tableName: 'pollutant_data', timestamps: true })

AqiSnapshot.hasOne(PollutantData,    { foreignKey: 'snapshot_id', onDelete: 'CASCADE' })
PollutantData.belongsTo(AqiSnapshot, { foreignKey: 'snapshot_id' })

module.exports = PollutantData