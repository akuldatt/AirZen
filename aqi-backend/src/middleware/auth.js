const jwt    = require('jsonwebtoken')
const User   = require('../models/User')
const { jwtSecret } = require('../config/env')

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { code:'NO_TOKEN', message:'Please log in to continue.' }
      })
    }

    const token   = header.split(' ')[1]
    const decoded = jwt.verify(token, jwtSecret)
    const user    = await User.findByPk(decoded.id)

    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code:'USER_NOT_FOUND', message:'User no longer exists.' }
      })
    }

    req.user = user
    next()

  } catch {
    res.status(401).json({
      success: false,
      error: { code:'INVALID_TOKEN', message:'Session expired. Please log in again.' }
    })
  }
}