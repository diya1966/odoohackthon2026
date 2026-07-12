import express from 'express'
import cors from 'cors'
import { config } from './config/index.js'
import { errorHandler } from './middleware/errorHandler.js'

// Routes
import authRoutes from './routes/auth.js'
import vehicleRoutes from './routes/vehicles.js'
import driverRoutes from './routes/drivers.js'
import routeRoutes from './routes/routes.js'
import dashboardRoutes from './routes/dashboard.js'
import tripRoutes from './routes/trips.js'
import maintenanceRoutes from './routes/maintenance.js'
import fuelLogRoutes from './routes/fuelLogs.js'
import expenseRoutes from './routes/expenses.js'
import analyticsRoutes from './routes/analytics.js'
import reportsRoutes from './routes/reports.js'
import userRoutes from './routes/users.js'

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/vehicles', vehicleRoutes)
app.use('/api/drivers', driverRoutes)
app.use('/api/routes', routeRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/trips', tripRoutes)
app.use('/api/maintenance', maintenanceRoutes)
app.use('/api/fuel-logs', fuelLogRoutes)
app.use('/api/expenses', expenseRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api/users', userRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TransitOps API is running' })
})

// Error handling
app.use(errorHandler)

// Start server
app.listen(config.port, () => {
  console.log(`🚀 Server running on port ${config.port}`)
  console.log(`📡 API: http://localhost:${config.port}`)
})
