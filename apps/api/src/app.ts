import express from 'express'
import cors from 'cors'
import { errorHandler } from './core/error-handler'
import { authRoutes } from './modules/auth/auth.routes'

const app = express()

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
}))
app.use(express.json())

// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API Routes
app.use('/api/auth', authRoutes)

// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: 'Endpoint not found',
        },
    })
})

// Error handler
app.use(errorHandler)

export { app }
