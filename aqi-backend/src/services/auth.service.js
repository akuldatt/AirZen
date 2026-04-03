const jwt  = require('jsonwebtoken')
const User = require('../models/User')
const { jwtSecret, jwtExpiresIn } = require('../config/env')

const generateToken = (id) =>
  jwt.sign({ id }, jwtSecret, { expiresIn: jwtExpiresIn })

const signup = async ({ name, email, password, mobile_number }) => {
  if (await User.findOne({ where: { email } })) {
    throw { status:409, code:'EMAIL_EXISTS', message:'Email already registered. Please log in.' }
  }
  const user = await User.create({ name, email, password, mobile_number })
  return {
    token: generateToken(user.id),
    user:  { id:user.id, name:user.name, email:user.email },
  }
}

const login = async ({ email, password }) => {
  const user = await User.scope('withPassword').findOne({ where: { email } })
  if (!user || !(await user.comparePassword(password))) {
    throw { status:401, code:'INVALID_CREDENTIALS', message:'Invalid email or password.' }
  }
  return {
    token: generateToken(user.id),
    user:  { id:user.id, name:user.name, email:user.email },
  }
}

module.exports = { signup, login }