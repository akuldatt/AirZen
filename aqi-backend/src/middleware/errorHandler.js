module.exports = (err, req, res, next) => {
  console.error(`[ERR] ${req.method} ${req.path}:`, err.message)
  res.status(err.status || 500).json({
    success: false,
    error: {
      code:    err.code    || 'INTERNAL_ERROR',
      message: err.message || 'Something went wrong.',
      status:  err.status  || 500,
    }
  })
}