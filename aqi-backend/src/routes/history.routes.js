const router = require('express').Router()
const {
  getHistory,
  getCities,
  getUserStats,
  getCityTrend,
} = require('../controllers/history.controller')

router.get('/',        getHistory)
router.get('/cities',  getCities)
router.get('/stats',   getUserStats)
router.get('/trend',   getCityTrend)

module.exports = router