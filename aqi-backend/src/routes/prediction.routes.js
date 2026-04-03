const router = require('express').Router()
const {
  predict,
  getPredictionHistory,
  getPredictionStats,
} = require('../controllers/prediction.controller')

router.post('/predict',  predict)
router.get('/history',   getPredictionHistory)
router.get('/stats',     getPredictionStats)

module.exports = router
