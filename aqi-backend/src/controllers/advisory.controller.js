const { getAdvisory } = require('../services/advisory.service')

exports.fetchAdvisory = (req, res, next) => {
  try {
    const data = getAdvisory(parseInt(req.query.aqi))
    res.json({ success:true, data })
  } catch (err) {
    next(err)
  }
}