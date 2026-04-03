const app = require('./src/app')
const { connectDB } = require('./src/config/db')
const { port } = require('./src/config/env')

const start = async () => {
  await connectDB()
  app.listen(port, () => {
    console.log(`🚀 Server running → http://localhost:${port}`)
    console.log(`❤️  Health check  → http://localhost:${port}/health`)
  })
}

start()