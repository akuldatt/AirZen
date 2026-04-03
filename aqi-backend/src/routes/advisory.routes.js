const router    = require('express').Router()
const { query } = require('express-validator')
const validate  = require('../middleware/validate')
const { fetchAdvisory } = require('../controllers/advisory.controller')

router.get('/',
  [
    query('aqi')
      .isInt({ min:0, max:999 })
      .withMessage('AQI must be a number between 0 and 999'),
  ],
  validate,
  fetchAdvisory
)

module.exports = router