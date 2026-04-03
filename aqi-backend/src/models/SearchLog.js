const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const SearchLog = sequelize.define('SearchLog', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  city:        { type: DataTypes.STRING(100), allowNull: false },
  ip_hash:     { type: DataTypes.STRING(64) },
  searched_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'search_logs', timestamps: false })

module.exports = SearchLog