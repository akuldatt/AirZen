const router     = require('express').Router()
const { body }   = require('express-validator')
const validate   = require('../middleware/validate')
const { handleSignup, handleLogin } = require('../controllers/auth.controller')

router.post('/signup',
  [
    body('name')
      .trim()
      .notEmpty().withMessage('Name is required'),
    body('email')
      .isEmail().withMessage('Valid email is required')
      .normalizeEmail(),
    body('password')
      .isLength({ min:6 }).withMessage('Password must be at least 6 characters'),
    body('mobile_number')
      .optional()
      .isMobilePhone().withMessage('Enter a valid mobile number'),
  ],
  validate,
  handleSignup
)

router.post('/login',
  [
    body('email')
      .isEmail().withMessage('Valid email is required'),
    body('password')
      .notEmpty().withMessage('Password is required'),
  ],
  validate,
  handleLogin
)

module.exports = router