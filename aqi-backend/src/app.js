const express   = require('express')
const helmet    = require('helmet')
const cors      = require('cors')
const rateLimit = require('express-rate-limit')
const protect   = require('./middleware/auth')
const errorHandler = require('./middleware/errorHandler')

const app = express()

app.use(helmet())
app.use(cors({
  origin:  ['http://localhost:5173', 'http://localhost:3000'],
  methods: ['GET', 'POST'],
}))
app.use(express.json())

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      100,
  message:  { success:false, error:{ message:'Too many requests. Try later.' } },
}))

app.get('/health', (_, res) => res.json({ status:'ok' }))

app.use('/api/auth',     require('./routes/auth.routes'))
app.use('/api/aqi',      protect, require('./routes/aqi.routes'))
app.use('/api/advisory', protect, require('./routes/advisory.routes'))
app.use('/api/ml',       protect, require('./routes/ml.routes'))
app.use('/api/predictions', protect, require('./routes/prediction.routes'))
app.use('/api/history',     protect, require('./routes/history.routes'))

app.use((_, res) => res.status(404).json({
  success: false,
  error: { message:'Route not found' }
}))
app.use(errorHandler)

module.exports = app