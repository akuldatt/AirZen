const NodeCache = require('node-cache')
const { cacheTTL } = require('./env')

const cache = new NodeCache({
  stdTTL:      cacheTTL,
  checkperiod: 60,
  useClones:   false,
})

module.exports = cache
