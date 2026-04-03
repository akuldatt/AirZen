const router = require('express').Router()
const axios  = require('axios')

const ML_BASE = 'http://localhost:5001'

router.post('/predict', async (req, res) => {
  try {
    const { data } = await axios.post(
      `${ML_BASE}/predict`,
      req.body,
      { timeout: 10000 }
    )
    res.json(data)
  } catch (err) {
    res.status(500).json({
      success: false,
      error: { message: 'ML service unavailable.' }
    })
  }
})

router.get('/correlation', async (req, res) => {
  try {
    const { data } = await axios.get(
      `${ML_BASE}/correlation`,
      { params: req.query, timeout: 10000 }
    )
    res.json(data)
  } catch (err) {
    res.status(500).json({
      success: false,
      error: { message: 'ML service unavailable.' }
    })
  }
})

router.get('/feature-importance', async (req, res) => {
  try {
    const { data } = await axios.get(
      `${ML_BASE}/feature-importance`,
      { timeout: 10000 }
    )
    res.json(data)
  } catch (err) {
    res.status(500).json({
      success: false,
      error: { message: 'ML service unavailable.' }
    })
  }
})

router.get('/stats', async (req, res) => {
  try {
    const { data } = await axios.get(
      `${ML_BASE}/stats`,
      { params: req.query, timeout: 10000 }
    )
    res.json(data)
  } catch (err) {
    res.status(500).json({
      success: false,
      error: { message: 'ML service unavailable.' }
    })
  }
})

router.get('/model-status', async (req, res) => {
  try {
    const { data } = await axios.get(
      `${ML_BASE}/model-status`,
      { timeout: 10000 }
    )
    res.json(data)
  } catch (err) {
    res.status(500).json({
      success: false,
      error: { message: 'ML service unavailable.' }
    })
  }
})

module.exports = router
