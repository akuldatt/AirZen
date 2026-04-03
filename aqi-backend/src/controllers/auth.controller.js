const { signup, login } = require('../services/auth.service')

exports.handleSignup = async (req, res, next) => {
  try {
    const result = await signup(req.body)
    res.status(201).json({ success:true, data:result })
  } catch (err) {
    next(err)
  }
}

exports.handleLogin = async (req, res, next) => {
  try {
    const result = await login(req.body)
    res.json({ success:true, data:result })
  } catch (err) {
    next(err)
  }
}