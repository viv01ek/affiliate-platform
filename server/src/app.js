import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import authRoutes from './modules/auth/auth.routes.js'
import userRoutes from './modules/users/users.routes.js'
import productRoutes from './modules/products/products.routes.js'
import affiliateRoutes from './modules/affiliate/affiliate.routes.js'
import trackingRoutes from './modules/tracking/tracking.routes.js'
import redirectRoutes from './modules/tracking/redirect.routes.js'
import webhookRoutes from './modules/tracking/webhooks.routes.js'
import walletRoutes from './modules/wallet/wallet.routes.js'
import adminRoutes from './modules/admin/admin.routes.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())
app.use(cookieParser())

app.get('/', (req, res) => {
  res.send('Baby API is running. Try /api/health')
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Baby API is alive' })
})

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/products', productRoutes)
app.use('/api/affiliate', affiliateRoutes)
app.use('/api/tracking', trackingRoutes)
app.use('/api/wallet', walletRoutes)
app.use('/api/webhooks', webhookRoutes)
app.use('/api/admin', adminRoutes)

app.use('/r', redirectRoutes)

app.use(errorHandler)

export default app
