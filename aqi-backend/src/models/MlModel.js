const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const MlModel = sequelize.define('MlModel', {
  id:            { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  model_name:    { type: DataTypes.STRING(50), allowNull: false },
  algorithm:     { type: DataTypes.STRING(50), allowNull: false },
  accuracy:      { type: DataTypes.FLOAT },
  mae:           { type: DataTypes.FLOAT },
  r2_score:      { type: DataTypes.FLOAT },
  total_samples: { type: DataTypes.INTEGER },
  features:      { type: DataTypes.TEXT },
  model_version: { type: DataTypes.STRING(20), defaultValue: '1.0' },
  is_active:     { type: DataTypes.BOOLEAN, defaultValue: true },
  trained_at:    { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'ml_models', timestamps: false })

module.exports = MlModel