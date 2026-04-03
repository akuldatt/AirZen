const router    = require('express').Router()
const { query } = require('express-validator')
const validate  = require('../middleware/validate')
const { fetchByCity, fetchByCoords, fetchSuggestions } = require('../controllers/aqi.controller')

router.get('/city',
  [query('name').notEmpty().withMessage('City name is required').trim()],
  validate,
  fetchByCity
)

router.get('/coords',
  [
    query('lat').isFloat({ min:-90,  max:90  }).withMessage('Invalid lat'),
    query('lon').isFloat({ min:-180, max:180 }).withMessage('Invalid lon'),
  ],
  validate,
  fetchByCoords
)

router.get('/suggestions',
  [query('q').notEmpty().withMessage('Query is required').trim()],
  validate,
  fetchSuggestions
)

module.exports = router
router.get('/history-coords',
  [
    query('lat').isFloat({ min:-90,  max:90  }).withMessage('Invalid lat'),
    query('lon').isFloat({ min:-180, max:180 }).withMessage('Invalid lon'),
  ],
  validate,
  require('../controllers/aqi.controller').fetchHistoryByCoords
)