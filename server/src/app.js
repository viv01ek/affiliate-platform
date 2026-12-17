import express from 'express'
import cors from 'cors'

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Baby API is alive' })
})
app.get('/', (req, res) => {
  res.send('Baby API is running. Try /api/health')
})

export default app
