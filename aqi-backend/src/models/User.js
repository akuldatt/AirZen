const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')
const bcrypt = require('bcryptjs')

const User = sequelize.define('User', {
  id:            { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name:          { type: DataTypes.STRING(60),  allowNull: false },
  email:         { type: DataTypes.STRING(100), allowNull: false, unique: true },
  password:      { type: DataTypes.STRING(100), allowNull: false },
  mobile_number: { type: DataTypes.STRING(15),  allowNull: true },
}, {
  tableName: 'users',
  timestamps: true,
  defaultScope: { attributes: { exclude: ['password'] } },
  scopes: { withPassword: { attributes: {} } },
})

User.beforeSave(async (user) => {
  if (user.changed('password')) {
    user.password = await bcrypt.hash(user.password, 10)
  }
})

User.prototype.comparePassword = function (entered) {
  return require('bcryptjs').compare(entered, this.password)
}

module.exports = User