const { Sequelize } = require('sequelize')
const { db } = require('./env')

const sequelize = new Sequelize(db.name, db.user, db.password, {
  host:    db.host,
  port:    db.port,
  dialect: 'mysql',
  logging: false,
  pool: { max:5, min:0, acquire:30000, idle:10000 },
})

const connectDB = async () => {
  try {
    await sequelize.authenticate()
    console.log('✅ MySQL connected')
    await sequelize.sync({ alter: true })
    console.log('✅ Tables synced')
  } catch (err) {
    console.error('❌ DB connection failed:', err.message)
    process.exit(1)
  }
}

module.exports = { sequelize, connectDB }