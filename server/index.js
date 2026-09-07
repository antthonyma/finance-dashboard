import pool from './db/pool.js'
import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'

import authRoutes from './routes/auth.js'
import transactionRoutes from './routes/transactions.js'
import budgetRoutes from './routes/budget.js'
import importRoutes from './routes/import.js'
import reportRoutes from './routes/report.js'

const app = express()

app.use(cors({
    origin: (origin, callback) => {
        const allowed = [
            'http://localhost:5173',
            process.env.FRONTEND_URL,
        ]
        if (!origin || allowed.includes(origin) || origin.endsWith('.vercel.app')) {
            callback(null, true)
        } else {
            callback(new Error('Not allowed by CORS'))
        }
    }
}))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/budget', budgetRoutes)
app.use('/api/import', importRoutes)
app.use('/api/report', reportRoutes)

app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1')
        res.json({ message: 'Server is running!' })
    } catch (err) {
        res.status(500).json({ message: 'Database connection failed.' })
    }
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})